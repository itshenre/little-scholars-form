import mongoose from 'mongoose';
import { Submission } from '../lib/models/Submission.js';
import dotenv from 'dotenv';

dotenv.config();

// Parse a submission record and map to Submission schema
function mapFormData(rawData) {
  const formData = {};

  // Step 1: Services Requested & Preferred Settings
  if (rawData['Services Requested'] || rawData['servicesRequested']) {
    formData.servicesRequested = rawData['Services Requested'] || rawData['servicesRequested'];
  }
  if (rawData['Preferred Setting(s)'] || rawData['preferredSettings']) {
    formData.preferredSettings = rawData['Preferred Setting(s)'] || rawData['preferredSettings'];
  }
  if (rawData['Referral Source'] || rawData['referralSource']) {
    formData.referralSource = rawData['Referral Source'] || rawData['referralSource'];
  }

  // Step 2: Client Demographics
  if (rawData['Preferred Name'] || rawData['preferredName']) {
    formData.preferredName = rawData['Preferred Name'] || rawData['preferredName'];
  }
  if (rawData['Gender'] || rawData['gender']) {
    formData.gender = rawData['Gender'] || rawData['gender'];
  }
  if (rawData['Primary Home Language'] || rawData['homeLanguage']) {
    formData.homeLanguage = rawData['Primary Home Language'] || rawData['homeLanguage'];
  }
  if (rawData['Other Languages Spoken'] || rawData['otherLanguages']) {
    formData.otherLanguages = rawData['Other Languages Spoken'] || rawData['otherLanguages'];
  }
  if (rawData['Home Physical Address'] || rawData['homeAddress']) {
    formData.homeAddress = rawData['Home Physical Address'] || rawData['homeAddress'];
  }

  // Step 3: Insurance
  if (rawData['Primary Insurance Provider'] || rawData['primaryInsurance']) {
    formData.primaryInsurance = rawData['Primary Insurance Provider'] || rawData['primaryInsurance'];
  }
  if (rawData['Policy / Member ID'] || rawData['policyId']) {
    formData.policyId = rawData['Policy / Member ID'] || rawData['policyId'];
  }
  if (rawData['Group Number'] || rawData['groupNumber']) {
    formData.groupNumber = rawData['Group Number'] || rawData['groupNumber'];
  }
  if (rawData['Referring Physician'] || rawData['referringPhysician']) {
    formData.referringPhysician = rawData['Referring Physician'] || rawData['referringPhysician'];
  }

  // Step 4: School Information
  if (rawData['School Name'] || rawData['schoolName']) {
    formData.schoolName = rawData['School Name'] || rawData['schoolName'];
  }
  if (rawData['Grade Level'] || rawData['gradeLevel']) {
    formData.gradeLevel = rawData['Grade Level'] || rawData['gradeLevel'];
  }
  if (rawData['School District'] || rawData['schoolDistrict']) {
    formData.schoolDistrict = rawData['School District'] || rawData['schoolDistrict'];
  }
  if (rawData['Teacher Name'] || rawData['teacherName']) {
    formData.teacherName = rawData['Teacher Name'] || rawData['teacherName'];
  }
  if (rawData['Active IEP?'] || rawData['activeIEP']) {
    formData.activeIEP = rawData['Active IEP?'] || rawData['activeIEP'];
  }
  if (rawData['Active 504 Plan?'] || rawData['active504']) {
    formData.active504 = rawData['Active 504 Plan?'] || rawData['active504'];
  }
  if (rawData['Special Ed Services?'] || rawData['specialEdServices']) {
    formData.specialEdServices = rawData['Special Ed Services?'] || rawData['specialEdServices'];
  }
  if (rawData['Current Services in School'] || rawData['currentSchoolServices']) {
    formData.currentSchoolServices = rawData['Current Services in School'] || rawData['currentSchoolServices'];
  }

  // Step 5: Family Routines
  if (rawData['Household Members & Siblings'] || rawData['householdMembers']) {
    formData.householdMembers = rawData['Household Members & Siblings'] || rawData['householdMembers'];
  }
  if (rawData['Favorite Activities & Screen Time'] || rawData['favoriteActivities']) {
    formData.favoriteActivities = rawData['Favorite Activities & Screen Time'] || rawData['favoriteActivities'];
  }
  if (rawData['Morning & Evening Routine'] || rawData['morningEveningRoutine']) {
    formData.morningEveningRoutine = rawData['Morning & Evening Routine'] || rawData['morningEveningRoutine'];
  }
  if (rawData['Sleep Routine & Challenges'] || rawData['sleepRoutine']) {
    formData.sleepRoutine = rawData['Sleep Routine & Challenges'] || rawData['sleepRoutine'];
  }

  // Step 6: Developmental History
  if (rawData['Gestational Age / Birth Weight'] || rawData['gestationalAge']) {
    formData.gestationalAge = rawData['Gestational Age / Birth Weight'] || rawData['gestationalAge'];
  }
  if (rawData['Pregnancy Complications'] || rawData['pregnancyComplications']) {
    formData.pregnancyComplications = rawData['Pregnancy Complications'] || rawData['pregnancyComplications'];
  }
  if (rawData['NICU Stay'] || rawData['nicuStay']) {
    formData.nicuStay = rawData['NICU Stay'] || rawData['nicuStay'];
  }
  if (rawData['Age Walked'] || rawData['ageWalked']) {
    formData.ageWalked = rawData['Age Walked'] || rawData['ageWalked'];
  }
  if (rawData['Age First Words / Phrases'] || rawData['ageFirstWords']) {
    formData.ageFirstWords = rawData['Age First Words / Phrases'] || rawData['ageFirstWords'];
  }
  if (rawData['Age Toilet Trained'] || rawData['ageToiletTrained']) {
    formData.ageToiletTrained = rawData['Age Toilet Trained'] || rawData['ageToiletTrained'];
  }
  if (rawData['Developmental Regressions'] || rawData['developmentalRegressions']) {
    formData.developmentalRegressions = rawData['Developmental Regressions'] || rawData['developmentalRegressions'];
  }
  if (rawData['Primary Developmental Concerns'] || rawData['developmentalConcerns']) {
    formData.developmentalConcerns = rawData['Primary Developmental Concerns'] || rawData['developmentalConcerns'];
  }

  // Step 7: Medical History
  if (rawData['Medical Diagnoses'] || rawData['medicalDiagnoses']) {
    formData.medicalDiagnoses = rawData['Medical Diagnoses'] || rawData['medicalDiagnoses'];
  }
  if (rawData['Diagnosing Physician'] || rawData['diagnosingPhysician']) {
    formData.diagnosingPhysician = rawData['Diagnosing Physician'] || rawData['diagnosingPhysician'];
  }
  if (rawData['Current Medications'] || rawData['currentMedications']) {
    formData.currentMedications = rawData['Current Medications'] || rawData['currentMedications'];
  }
  if (rawData['Known Allergies'] || rawData['knownAllergies']) {
    formData.knownAllergies = rawData['Known Allergies'] || rawData['knownAllergies'];
  }
  if (rawData['Primary Care Physician'] || rawData['primaryCarePhysician']) {
    formData.primaryCarePhysician = rawData['Primary Care Physician'] || rawData['primaryCarePhysician'];
  }
  if (rawData['Prior Evaluations / Specialists Consulted'] || rawData['priorEvaluations']) {
    formData.priorEvaluations = rawData['Prior Evaluations / Specialists Consulted'] || rawData['priorEvaluations'];
  }

  // ABA & Behavioral Characteristics
  if (rawData['Behavior Help (ABA) & Behavioral Characteristics'] || rawData['behavioralCharacteristics']) {
    formData.behavioralCharacteristics = rawData['Behavior Help (ABA) & Behavioral Characteristics'] || rawData['behavioralCharacteristics'];
  }
  if (rawData['Behavioral Description & Triggers'] || rawData['behavioralDescription']) {
    formData.behavioralDescription = rawData['Behavioral Description & Triggers'] || rawData['behavioralDescription'];
  }
  if (rawData['Parent Goals for ABA Therapy'] || rawData['abaTherapyGoals']) {
    formData.abaTherapyGoals = rawData['Parent Goals for ABA Therapy'] || rawData['abaTherapyGoals'];
  }

  // Step 11: Strengths & Goals
  if (rawData['Prior Therapies Received'] || rawData['priorTherapies']) {
    formData.priorTherapies = rawData['Prior Therapies Received'] || rawData['priorTherapies'];
  }
  if (rawData["Child's Strengths & Interests"] || rawData['childStrengths']) {
    formData.childStrengths = rawData["Child's Strengths & Interests"] || rawData['childStrengths'];
  }
  if (rawData['Short-Term Goals'] || rawData['shortTermGoals']) {
    formData.shortTermGoals = rawData['Short-Term Goals'] || rawData['shortTermGoals'];
  }
  if (rawData['Long-Term Goals'] || rawData['longTermGoals']) {
    formData.longTermGoals = rawData['Long-Term Goals'] || rawData['longTermGoals'];
  }
  if (rawData['Designated Emergency Contact'] || rawData['emergencyContact']) {
    formData.emergencyContact = rawData['Designated Emergency Contact'] || rawData['emergencyContact'];
  }

  return formData;
}

async function importSubmission(data) {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI;
    const dbName = process.env.MONGODB_DB_NAME;

    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable not set');
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      dbName,
      retryWrites: true,
      w: 'majority',
    });

    // Map the form data
    const formData = mapFormData(data.formData || data);

    // Create the submission record
    const submission = new Submission({
      childName: data.childName || '',
      parentName: data.parentName || '',
      parentEmail: data.parentEmail || '',
      parentPhone: data.parentPhone || '',
      intakeConductedBy: data.intakeConductedBy || '',
      intakeStaffEmail: data.intakeStaffEmail || '',
      intakeStaffRole: data.intakeStaffRole || '',
      status: data.status || 'new',
      formData,
      submittedAt: data.submittedAt || new Date(),
      version: 1,
    });

    // Add an activity log entry
    submission.activityLog.push({
      action: 'imported',
      performedBy: 'System',
      performedByEmail: 'system@littlescholars.local',
      timestamp: new Date(),
      details: 'Imported from legacy database',
    });

    await submission.save();
    console.log('✅ Submission imported successfully!');
    console.log('ID:', submission._id);
    console.log('Child:', submission.childName);
    console.log('Parent:', submission.parentName);

    return submission;
  } catch (error) {
    console.error('❌ Import failed:', error.message);
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

// If run directly from command line
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
Usage: node scripts/import-submissions.js <json-file>

Example:
  node scripts/import-submissions.js submission.json

The JSON file should contain:
{
  "childName": "Elsa Omoregie",
  "parentName": "Katie Omoregie",
  "parentEmail": "katie.omoregie@yahoo.com",
  "parentPhone": "9492935583",
  "intakeConductedBy": "Katie Omoregie",
  "intakeConductedBy": "Parent / Remote",
  "status": "new",
  "submittedAt": "2026-12-06T15:24:51.676Z",
  "formData": {
    "servicesRequested": "ABA Therapy",
    ... all other form fields
  }
}
    `);
    process.exit(0);
  }

  const filePath = args[0];
  try {
    const fs = await import('fs');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(fileContent);
    await importSubmission(data);
  } catch (error) {
    console.error('Error reading file:', error.message);
    process.exit(1);
  }
}

export { importSubmission, mapFormData };
