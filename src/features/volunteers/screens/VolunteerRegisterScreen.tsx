import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import {
  Badge,
  Banner,
  Button,
  Card,
  Chip,
  Select,
  Text,
  TextInput,
  Textarea,
} from '@/components/ui';
import { ROUTES, href } from '@/constants/routes';
import { childrenOf } from '@/features/profile/locations';
import { useTheme } from '@/theme';
import type { VolunteerHelpType } from '@/repositories/contracts/volunteer';
import { AvailabilityGrid } from '../components/AvailabilityGrid';
import { VolunteerScaffold } from '../components/VolunteerScaffold';
import { useVolunteerProfile } from '../hooks/use-volunteer-profile';
import { VOLUNTEER_SKILL_KEYS } from '../state/skill-label';

const HELP_TYPES: readonly VolunteerHelpType[] = [
  'donation_delivery',
  'wedding_coordination',
  'partner_visits',
];

export function VolunteerRegisterScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const profile = useVolunteerProfile();

  const governorates = useMemo(() => childrenOf(null), []);

  const errorText = (field: string): string | undefined => {
    const key = profile.fieldErrors[field];
    return key ? t(key) : undefined;
  };

  const submit = async (): Promise<void> => {
    const result = await profile.submit();
    if (result.ok) router.replace(href(ROUTES.volunteers.root));
  };

  return (
    <VolunteerScaffold
      testID="volunteer-register-screen"
      title={t('marketplace:volunteers.register.title')}
      subtitle={t('marketplace:volunteers.register.subtitle')}
      notConnectedRetry={profile.refetch}
    >
      <Banner
        variant="info"
        message={t('marketplace:volunteers.register.privacyNote')}
        testID="volunteer-privacy-note"
      />

      {profile.profile ? (
        <Card style={{ gap: theme.spacing[2] }} testID="volunteer-existing-profile">
          <Text variant="h3">{t('marketplace:volunteers.register.existing')}</Text>
          <Text variant="body" color="secondary">
            {t(profile.profile.skillLabel)}
          </Text>
          <Badge
            variant="success"
            size="sm"
            label={t('marketplace:volunteers.availability.selected', {
              count: profile.profile.availableCells,
            })}
          />
        </Card>
      ) : null}

      <Select
        testID="volunteer-skill"
        label={t('marketplace:volunteers.register.skill')}
        required
        value={profile.form.skillKey}
        options={VOLUNTEER_SKILL_KEYS.map((key) => ({ value: key, label: t(key) }))}
        onChange={(value) => profile.patch({ skillKey: value })}
        errorText={errorText('skillKey')}
      />

      <Text variant="captionStrong" color="secondary">
        {t('marketplace:volunteers.register.regions')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: theme.spacing[2] }}
        testID="volunteer-regions"
      >
        {governorates.map((region) => (
          <Chip
            key={region.id}
            label={t(region.nameKey)}
            selected={profile.form.governorateIds.includes(region.id)}
            onPress={() => profile.toggleRegion(region.id)}
            testID={`volunteer-region-${region.id}`}
          />
        ))}
      </ScrollView>
      {errorText('governorateIds') ? (
        <Text variant="caption" color="accent" testID="volunteer-regions-error">
          {errorText('governorateIds')}
        </Text>
      ) : null}

      <Text variant="captionStrong" color="secondary">
        {t('marketplace:volunteers.register.helpTypes')}
      </Text>
      <View style={{ gap: theme.spacing[2] }}>
        {HELP_TYPES.map((helpType) => (
          <Chip
            key={helpType}
            label={t(`marketplace:volunteers.helpTypes.${helpType}`)}
            selected={profile.form.helpTypes.includes(helpType)}
            onPress={() => profile.toggleHelpType(helpType)}
            testID={`volunteer-help-${helpType}`}
          />
        ))}
      </View>
      {errorText('helpTypes') ? (
        <Text variant="caption" color="accent" testID="volunteer-help-error">
          {errorText('helpTypes')}
        </Text>
      ) : null}

      <TextInput
        testID="volunteer-skills"
        label={t('marketplace:volunteers.register.skills')}
        helpText={t('marketplace:volunteers.register.skillsHelp')}
        value={profile.form.skills.join(', ')}
        onChangeText={(text) =>
          profile.patch({
            skills: text
              .split(',')
              .map((skill) => skill.trim())
              .filter((skill) => skill.length > 0),
          })
        }
      />

      <Card style={{ gap: theme.spacing[2] }} testID="volunteer-availability-card">
        <Text variant="h3">{t('marketplace:volunteers.register.availability')}</Text>
        <Text variant="caption" color="secondary">
          {t('marketplace:volunteers.register.availabilityHelp')}
        </Text>
        <AvailabilityGrid
          value={profile.form.availability}
          onToggle={profile.toggleAvailability}
          disabled={profile.busy}
          testID="volunteer-availability"
        />
      </Card>

      <Textarea
        testID="volunteer-note"
        label={t('marketplace:volunteers.register.note')}
        value={profile.form.note ?? ''}
        onChangeText={(value) => profile.patch({ note: value.length > 0 ? value : null })}
        minHeight={80}
      />

      {profile.error ? (
        <Banner
          variant="error"
          message={
            profile.error.meta.code === 'INVALID_VOLUNTEER'
              ? t('marketplace:volunteers.errors.invalidVolunteer')
              : t('marketplace:volunteers.errors.noSession')
          }
          testID="volunteer-register-error"
        />
      ) : null}

      <Button
        fullWidth
        loading={profile.busy}
        label={t('marketplace:volunteers.register.submit')}
        onPress={() => {
          void submit();
        }}
        testID="volunteer-register-submit"
      />
      <View style={{ height: theme.spacing[4] }} />
    </VolunteerScaffold>
  );
}
