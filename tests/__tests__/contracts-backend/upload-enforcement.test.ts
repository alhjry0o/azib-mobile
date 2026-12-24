// P19.3 — HTTP proof of validate-upload mode:'post'. The bytes are read by the
// SERVICE client from Storage, so a crafted client cannot lie about them.
// A refusal must also DELETE the object, and that deletion is proven by absence.
import {
  callFunction,
  errorCode,
  objectExists,
  pdfBytes,
  pngBytes,
  signUpActor,
  uploadObject,
  type Actor,
} from './security-helpers';

// application-docs has a 10MiB bucket limit, so a 5MiB+1 object can be
// uploaded and then refused by the FUNCTION (413). avatars-public-optional
// has a 5MiB bucket limit and would reject the upload before enforcement.
const BUCKET = 'application-docs';
const KIND = 'application-doc';
const IMAGE_MAX = 5242880; // RULES_V1.documentLimits.imageMaxBytes

describe('validate-upload post enforcement (HTTP)', () => {
  let owner: Actor;
  let stranger: Actor;

  beforeAll(async () => {
    owner = await signUpActor('upload-owner');
    stranger = await signUpActor('upload-stranger');
  });

  afterAll(async () => {
    await owner.client.auth.signOut({ scope: 'local' });
    await stranger.client.auth.signOut({ scope: 'local' });
  });

  it('accepts an object whose real bytes match the declared MIME', async () => {
    const relative = `${owner.userId}/ok-${Date.now()}.png`;
    await uploadObject(owner, BUCKET, relative, pngBytes(2048), 'image/png');
    const reply = await callFunction('validate-upload', owner.accessToken, {
      mode: 'post',
      kind: KIND,
      objectPath: relative,
      declaredMimeType: 'image/png',
    });
    expect(reply.status).toBe(200);
    expect(reply.body.securityControl).toBe(true);
    expect(reply.body.verifiedMime).toBe('image/png');
    expect(await objectExists(owner, BUCKET, relative)).toBe(true);
  });

  it('rejects a signature mismatch with 415 AND deletes the object', async () => {
    const relative = `${owner.userId}/lie-${Date.now()}.png`;
    // Real PDF bytes, declared as PNG.
    await uploadObject(owner, BUCKET, relative, pdfBytes(4096), 'image/png');
    expect(await objectExists(owner, BUCKET, relative)).toBe(true);

    const reply = await callFunction('validate-upload', owner.accessToken, {
      mode: 'post',
      kind: KIND,
      objectPath: relative,
      declaredMimeType: 'image/png',
    });
    expect(reply.status).toBe(415);
    expect(errorCode(reply)).toBe('MIME_BYTES_MISMATCH');
    expect(await objectExists(owner, BUCKET, relative)).toBe(false);
  });

  it('rejects an over-size object with 413 AND deletes it', async () => {
    const relative = `${owner.userId}/big-${Date.now()}.png`;
    await uploadObject(owner, BUCKET, relative, pngBytes(IMAGE_MAX + 1), 'image/png');
    const reply = await callFunction('validate-upload', owner.accessToken, {
      mode: 'post',
      kind: KIND,
      objectPath: relative,
      declaredMimeType: 'image/png',
    });
    expect(reply.status).toBe(413);
    expect(errorCode(reply)).toBe('FILE_TOO_LARGE');
    expect(await objectExists(owner, BUCKET, relative)).toBe(false);
  });

  it('refuses a path outside the caller prefix with 403 before any read', async () => {
    const reply = await callFunction('validate-upload', owner.accessToken, {
      mode: 'post',
      kind: KIND,
      objectPath: `${stranger.userId}/steal.png`,
      declaredMimeType: 'image/png',
    });
    expect(reply.status).toBe(403);
    expect(errorCode(reply)).toBe('OBJECT_PATH_FORBIDDEN');
  });
});
