/**
 * flattenFormData
 *
 * react-hook-form stores data using the exact register() key paths, so the
 * top-level shape is:
 *   { childFirstName, insurance: { name, policyNumber, ... }, aba: { aggression, ... }, ... }
 *
 * This function flattens that into a structured, single-level object
 * for storage and reporting in Azure DocumentDB / MongoDB.
 */
const MED_ROWS = ['row1', 'row2', 'row3', 'row4'] as const;

/** One line per filled medication-grid row (Step 6). Returns "" for records without a grid. */
const medsFromGrid = (d: Record<string, any>): string =>
  MED_ROWS.map((r) => d.medical?.medicationList?.[r])
    .filter((m) => m && [m.name, m.dosage, m.reason, m.provider].some((v) => String(v ?? '').trim()))
    .map((m) =>
      [m.name, m.dosage, m.reason ? `for ${m.reason}` : '', m.provider ? `prescribed by ${m.provider}` : '']
        .filter((v) => String(v ?? '').trim())
        .join(' — ')
    )
    .join('; ');

const currentMedications = (d: Record<string, any>): string => {
  const grid = medsFromGrid(d);
  const text = d.medical?.medications ?? '';
  return grid ? (text ? `${grid}; ${text}` : grid) : text; // old records: unchanged
};

export const flattenFormData = (d: Record<string, any>) => ({
  // ── Step 1 · Services Requested ──────────────────────────────────────────
  ChildFirstName:            d.client?.childFirstName      ?? "",
  ChildMiddleName:           d.client?.childMiddleName     ?? "",
  ChildLastName:             d.client?.childLastName       ?? "",
  ChildPreferredName:        d.client?.childPreferredName  ?? "",
  DateOfBirth:               d.client?.dateOfBirth         ?? "",
  Age:                       d.client?.age                 ?? "",
  Gender:                    d.client?.gender              ?? "",
  HomeAddress:               d.client?.homeAddress         ?? "",
  PrimaryLanguageHome:       d.client?.primaryLanguage     ?? "",
  OtherLanguages:            d.client?.otherLanguages      ?? "",
  ParentGuardianName:        d.client?.parentGuardianName  ?? "",
  RelationshipToChild:       d.client?.relationshipToChild ?? "",
  PrimaryPhone:              d.client?.primaryPhone        ?? "",
  SecondaryPhone:            d.client?.secondaryPhone      ?? "",
  EmailAddress:              d.client?.emailAddress        ?? "",
  PreferredContactMethod:    Array.isArray(d.client?.preferredContactMethod) ? d.client.preferredContactMethod.join(', ') : (d.client?.preferredContactMethod ?? ""),

  ServiceABA:                d.services?.aba               ?? false,
  ServiceSpeech:             d.services?.speech            ?? false,
  ServiceOccupational:       d.services?.occupational      ?? false,
  ServiceEducational:        d.services?.educational       ?? false,
  ServiceDiagnostic:         d.services?.diagnostic        ?? false,
  ServiceIEP:                d.services?.iep               ?? false,
  SettingClinic:             d.services?.preferredSetting?.clinic    ?? false,
  SettingHome:               d.services?.preferredSetting?.home      ?? false,
  SettingSchool:             d.services?.preferredSetting?.school    ?? false,
  SettingCommunity:          d.services?.preferredSetting?.community ?? false,
  HowDidYouHear:             d.services?.howDidYouHear     ?? "",

  // ── Step 2 · Insurance & Referral ────────────────────────────────────────
  InsuranceName:             d.insurance?.primaryPayer || d.insurance?.name || "",
  PolicyNumber:              d.insurance?.memberId || d.insurance?.policyNumber || "",
  GroupNumber:               d.insurance?.groupNumber             ?? "",
  InsurancePhone:            d.insurance?.phone                   ?? "",
  SubscriberName:            d.insurance?.policyHolderName || d.insurance?.subscriberName || "",
  SubscriberDob:             d.insurance?.subscriberDob           ?? "",
  SubscriberRelationship:    d.insurance?.subscriberRelationship  ?? "",
  SecondaryInsuranceName:    d.insurance?.secondaryInsurance || d.insurance?.secondaryName || "",
  SecondaryPolicyNumber:     d.insurance?.secondaryPolicyNumber   ?? "",
  ReferralSource:            d.insurance?.referralSource || d.referral?.source || "",
  ReferringPhysician:        d.referral?.physician                ?? "",
  PhysicianPhone:            d.referral?.physicianPhone           ?? "",
  PhysicianFax:              d.referral?.physicianFax             ?? "",

  // ── Step 3 · School Information ──────────────────────────────────────────
  SchoolName:                d.school?.schoolName || d.school?.name || "",
  GradeLevel:                d.school?.gradeLevel         ?? "",
  TeacherName:               d.school?.teacherContact || d.school?.teacherName || "",
  SchoolPhone:               d.school?.phone              ?? "",
  SchoolDistrict:            d.school?.district           ?? "",
  HasIEP:                    d.school?.hasIEP             ?? false,
  Has504:                    d.school?.has504             ?? false,
  HasSpecialEdServices:      d.school?.hasSpecialEdServices ?? false,
  SchoolCurrentServices:     d.school?.providedServices || d.school?.currentServices || "",
  AcademicConcerns:          d.school?.schoolConcerns || d.school?.academicConcerns || "",

  // ── Step 4 · Family Routines ─────────────────────────────────────────────
  PrimaryLanguage:           d.family?.primaryLanguage    ?? "",
  SecondaryLanguage:         d.family?.secondaryLanguage  ?? "",
  NumberOfSiblings:          d.family?.numberOfSiblings   ?? "",
  HouseholdMembers:          d.family?.householdMembers   ?? "",
  MorningRoutine:            d.family?.morningRoutine     ?? "",
  EveningRoutine:            d.family?.eveningRoutine     ?? "",
  SleepRoutine:              d.family?.sleepRoutine       ?? "",
  FavoriteActivities:        d.family?.favoriteActivities ?? "",
  ScreenTime:                d.family?.screenTime         ?? "",
  SocialActivities:          d.family?.socialActivities   ?? "",

  // ── Step 5 · Developmental History ──────────────────────────────────────
  GestationalAge:            d.developmental?.gestationalAge         ?? "",
  BirthWeight:               d.developmental?.birthWeight            ?? "",
  PregnancyComplications:    d.developmental?.pregnancyComplications ?? "",
  NicuStay:                  d.developmental?.nicuStay               ?? "",
  AgeWalked:                 d.developmental?.ageWalked              ?? "",
  AgeFirstWords:             d.developmental?.ageFirstWords          ?? "",
  AgePhrases:                d.developmental?.agePhrases             ?? "",
  AgeToiletTrained:          d.developmental?.ageToiletTrained       ?? "",
  DevelopmentalRegressions:  d.developmental?.regressions            ?? "",
  PrimaryConcern:            d.developmental?.primaryConcern         ?? "",
  ConcernCommunication:      d.dev?.concernCommunication  ?? false,
  ConcernSocial:             d.dev?.concernSocial         ?? false,
  ConcernBehavior:           d.dev?.concernBehavior       ?? false,
  ConcernAttention:          d.dev?.concernAttention      ?? false,
  ConcernSensory:            d.dev?.concernSensory        ?? false,
  ConcernMotor:              d.dev?.concernMotor          ?? false,
  ConcernSelfCare:           d.dev?.concernSelfCare       ?? false,
  ConcernPlay:               d.dev?.concernPlay           ?? false,

  // ── Step 6 · Medical History ─────────────────────────────────────────────
  MedicalDiagnoses:          d.medical?.diagnoses              ?? "",
  DiagnosingPhysician:       d.medical?.diagnosingPhysician    ?? "",
  PriorEvaluations:          d.medical?.evaluations            ?? "",
  OnMedication:              (d.medical?.onMedication ?? false) || Boolean(medsFromGrid(d)),
  CurrentMedications:        currentMedications(d),
  Allergies:                 d.medical?.allergies              ?? "",
  MedicalConditions:         d.medical?.conditions             ?? "",
  PrimaryCarePhysician:      d.medical?.primaryCarePhysician   ?? "",
  PcpPhone:                  d.medical?.pcpPhone               ?? "",
  Specialists:               d.medical?.specialists            ?? "",

  // ── Step 7 · Behavior Help (ABA) ─────────────────────────────────────────
  AbaAggression:             d.aba?.aggression           ?? false,
  AbaSelfInjury:             d.aba?.selfInjury           ?? false,
  AbaTantrums:               d.aba?.tantrums             ?? false,
  AbaElopement:              d.aba?.elopement            ?? false,
  AbaPropertyDestruction:    d.aba?.propertyDestruction  ?? false,
  AbaNoncompliance:          d.aba?.noncompliance        ?? false,
  AbaRepetitiveBehaviors:    d.aba?.repetitiveBehaviors  ?? false,
  AbaSelfStimulation:        d.aba?.selfStimulation      ?? false,
  AbaPica:                   d.aba?.pica                 ?? false,
  AbaToiletingIssues:        d.aba?.toiletingIssues      ?? false,
  BehaviorDescription:       d.aba?.behaviorDescription  ?? "",
  SkillCommunication:        d.aba?.skillCommunication   ?? false,
  SkillSocial:               d.aba?.skillSocial          ?? false,
  SkillPlaySkills:           d.aba?.skillPlaySkills      ?? false,
  SkillSelfCare:             d.aba?.skillSelfCare        ?? false,
  SkillAcademic:             d.aba?.skillAcademic        ?? false,
  SkillToileting:            d.aba?.skillToileting       ?? false,
  SkillEmotional:            d.aba?.skillEmotional       ?? false,
  SkillTransitions:          d.aba?.skillTransitions     ?? false,
  AbaParentGoals:            d.aba?.parentGoals          ?? "",
  EnvHome:                   d.aba?.environment?.home      ?? false,
  EnvClinic:                 d.aba?.environment?.clinic    ?? false,
  EnvSchool:                 d.aba?.environment?.school    ?? false,
  EnvCommunity:              d.aba?.environment?.community ?? false,

  // ── Step 8 · Speech & Language ───────────────────────────────────────────
  CommunicationLevel:        d.speech?.communicationLevel    ?? "",
  VocabularySize:            d.speech?.vocabularySize        ?? "",
  SpeechConcernArticulation: d.speech?.concernArticulation   ?? false,
  SpeechConcernFluency:      d.speech?.concernFluency        ?? false,
  SpeechConcernVoice:        d.speech?.concernVoice          ?? false,
  SpeechConcernReceptive:    d.speech?.concernReceptive      ?? false,
  SpeechConcernExpressive:   d.speech?.concernExpressive     ?? false,
  SpeechConcernPragmatic:    d.speech?.concernPragmatic      ?? false,
  SpeechConcernAAC:          d.speech?.concernAAC            ?? false,
  SpeechConcernFeeding:      d.speech?.concernFeeding        ?? false,
  FeedingConcerns:           d.speech?.feedingConcerns       ?? "",
  FoodTextures:              d.speech?.foodTextures          ?? "",
  NumberOfFoods:             d.speech?.numberOfFoods         ?? "",
  SpeechGoals:               d.speech?.goals                 ?? "",

  // ── Step 9 · Occupational Therapy ────────────────────────────────────────
  OtFineMotor:               d.ot?.fineMotor             ?? false,
  OtGrossMotor:              d.ot?.grossMotor            ?? false,
  OtSensoryProcessing:       d.ot?.sensoryProcessing     ?? false,
  OtSelfCare:                d.ot?.selfCare              ?? false,
  OtHandwriting:             d.ot?.handwriting           ?? false,
  OtVisualMotor:             d.ot?.visualMotor           ?? false,
  OtAttentionRegulation:     d.ot?.attentionRegulation   ?? false,
  OtPlaySkills:              d.ot?.playSkills            ?? false,
  OtFeedingOT:               d.ot?.feedingOT             ?? false,
  OtSocialParticipation:     d.ot?.socialParticipation   ?? false,
  SensorySeeking:            d.ot?.sensorySeeking        ?? "",
  SensoryAvoiding:           d.ot?.sensoryAvoiding       ?? "",
  SensoryTouch:              d.ot?.sensoryTouch          ?? false,
  SensorySound:              d.ot?.sensorySound          ?? false,
  SensoryLight:              d.ot?.sensoryLight          ?? false,
  SensorySmell:              d.ot?.sensorySmell          ?? false,
  SensoryTaste:              d.ot?.sensoryTaste          ?? false,
  SensoryMovement:           d.ot?.sensoryMovement       ?? false,
  SensoryBody:               d.ot?.sensoryBody           ?? false,
  OtGoals:                   d.ot?.goals                 ?? "",
  DailyLivingChallenges:     d.ot?.dailyLivingChallenges ?? "",

  // ── Step 10 · Prior Services & Goals ─────────────────────────────────────
  PriorTherapy:              d.history?.priorTherapy              ?? "",
  PriorABA:                  d.history?.priorABA                  ?? false,
  PriorSpeech:               d.history?.priorSpeech               ?? false,
  PriorOT:                   d.history?.priorOT                   ?? false,
  PriorPT:                   d.history?.priorPT                   ?? false,
  PriorMentalHealth:         d.history?.priorMentalHealth         ?? false,
  PriorFloortime:            d.history?.priorFloortime            ?? false,
  PriorSocialSkills:         d.history?.priorSocialSkills         ?? false,
  PriorEarlyIntervention:    d.history?.priorEarlyIntervention    ?? false,
  PriorServicesDetail:       d.history?.priorServicesDetail       ?? "",
  WhyServicesEnded:          d.history?.whyServicesEnded          ?? "",
  LongTermGoals:             d.history?.longTermGoals             ?? "",
  ShortTermGoals:            d.history?.shortTermGoals            ?? "",
  ChildStrengths:            d.history?.childStrengths            ?? "",
  AdditionalInfo:            d.history?.additionalInfo            ?? "",
  EmergencyContactName:      d.history?.emergencyContactName      ?? "",
  EmergencyContactRelationship: d.history?.emergencyContactRelationship ?? "",
  EmergencyContactPhone:     d.history?.emergencyContactPhone     ?? "",

  // ── Step 11 · Consent & Signature ────────────────────────────────────────
  TreatmentConsent:          d.consent?.treatmentConsent      ?? false,
  ReleaseConsent:            d.consent?.releaseConsent        ?? false,
  FinancialPolicy:           d.consent?.financialPolicy       ?? false,
  HipaaAcknowledgement:      d.consent?.hipaaAcknowledgement  ?? false,
  SignatoryName:             d.consent?.signatoryName         ?? "",
  SignatoryRelationship:     d.consent?.signatoryRelationship ?? "",
  SignatureDate:             d.consent?.signatureDate         ?? "",

  // ── Metadata ─────────────────────────────────────────────────────────────
  SubmittedAt: new Date().toISOString(),
});
