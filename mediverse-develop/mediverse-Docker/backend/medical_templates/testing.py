import os
import sys

# Add the project root directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


from sqlalchemy.orm import Session
from user_management.models import SessionLocal
from models import Template


db: Session = SessionLocal()

# Example templates
templates = [
    """HOSPITAL FOLLOW-UP SOAP Consultation TEMPLAE: Create hospital follow-up template for consultation using SOAP format, include the
ICD10 in the assessment plan with the primary ICD10 being the reason for admission
and the secondary ICD10 being for additional icd10""",
    """PHYSICIAN FIRST Consult Workflow TEMPLATE: Create workflow template for physician first consult: Format should be: History: Main
complaint: History of main complaint: Past Medical history: Medications: Allergies:
Past Surgical history: Social history: Calculate smoking pack year history: Family
history: Clinical examination: Vitals: Blood pressure: Heart rate: Resp rate: Oxygen
Saturation: General : CAJCOLD Systems: Chest: CVS: Abd: CNS: If no abnormality
stated for any of the systems, default to normal examination findings. Formulate
assessment: List ICD 10 codes: Plan: Blood tests: Radiology: Antibiotics: Anything else
that is relevant Suggest South African physician billing codes based on the following
table: Consultation codes: Physician 0107 New born attendance: Exclusive
attendance to baby at Caesarean section, normal delivery or visit in the ward (once per
patient) (items 0109, 0111, 0113, 0145, 0146 and/or 0147 may not be added to item
0107) Physician 0109 Hospital follow-up visit to patient in ward or nursing facility -
Refer to general rule G(a) for post-operative care (may only be charged once per day)
(not to be used with items 0111, 0145, 0146, 0147 or ICU items 1204-1214) Physician
0113 New born attendance: Emergency attendance to newborn at all hours (once per
patient) (items 0107, 0109, 0111, 0145, 0146 and/or 0147 may not be added to item
0113) Physician 0129 Prolonged face-to-face attendance to a patient: ADD to either
item 0192, item 0175 or item 0169 as appropriate, for each 15-minute period only if
service extends 10 minutes or more into the next 15-minute period following on the first
60 minutes Physician 0130 Telephone consultation (all hours) Physician 0132
Consulting service e.g. writing of repeat scripts or requesting routine pre-authorisation
without the physical presence of the patient (needs not be face-to-face contact)
("Consultation" via SMS or electronic media included) Physician 0133 Writing of
special motivations for procedures and treatment without the physical presence of a
patient (includes report on the clinical condition of a patient) requested by or on behalf of
a third party funder or its agent Physician 0145 For consultation/visit away from the
doctor's home or rooms (non-emergency): ADD only to the consultation/visit items
0190-0192, items 0173-0175, items 0161-0164 or items 0166-0169, as appropriate.
Note: Only one of items 0145, 0146 or 0147 may be charged and not combinations
thereof Physician 0146 For an unscheduled emergency consultation/visit at the
doctors' home or rooms, all hours: ADD only to the consultation/visit items 0190-0192,
items 0173-0175, items 0161-0164 or items 0166-0169, as appropriate. (Refer to
general rule B). Note: Only one of items 0145, 0146 or items 0147 may be charged and
not combinations thereof Physician 0147 For an unscheduled emergency
consultation/visit away from the doctor's home or rooms, all hours: ADD only to the
consultation/visit items 0190-0192, items 0173-0175, items 0161-0164 or items
0166-0169, as appropriate. Note: Only one of items 0145, 0146 or items 0147 may be
charged and not combinations thereof Physician 0173 First hospital consultation of
average duration. Includes counselling with the patient and/or family and co-ordinationwith other health care providers or liaison with third parties on behalf of the patient
Physician 0174 First hospital consultation of moderately above average duration.
Includes counselling with the patient and/or family and co-ordination with other health
care providers or liaison with third parties on behalf of the patient Physician 0175
First hospital consultation/visit of long duration and/or high complexity. Includes
counselling with the patient and/or family and co-ordination with other health care
providers or liaison with third parties on behalf of the patient Physician 0190 New
and established patient: Consultation/visit of new or established patient of an average
duration and/or complexity. Includes counselling with the patient and/or family and
co-ordination with other health care providers or liaison with third parties on behalf of the
patient (for hospital consultation/visit - refer to item 0173-0175 or item 0109) - not
appropriate for pre-anaesthetic assessment followed by the appropriate anaesthetics -
refer to new anaesthetic structure Physician 0191 New and established patient:
Consultation/visit of new or established patient of a moderately above average duration
and/or complexity. Includes counselling with the patient and/or family and co-ordination
with other health care providers or liaison with third parties on behalf of the patient (for
hospital consultation/visit - refer to item 0173-0175 or item 0109) - not appropriate for
preanaesthetic assessment followed by the appropriate anaesthetics - refer to new
anaesthetic structure Physician 0192 New and established patient: Consultation/visit
of new or established patient of long duration and/or high complexity. Includes
counselling with the patient and/or family and co-ordination with other health care
providers or liaison with third parties on behalf of the patient (for hospital
consultation/visit - refer to item 0173-0175 or item 0109) - not appropriate for
pre-anaesthetic assessment followed by the appropriate anaesthetics - refer to new
anaesthetic structure Physician 1204 Intensive care: Category 1: Cases requiring
intensive monitoring (to include cases where physiological instability is anticipated e.g.
diabetic pre-coma, asthma, gastro-intestinal haemorrhage, etc.): Per day Physician
1205 Intensive care: Category 2: Cases requiring active system support (where active
specialised intervention is required in cases such as acute myocardial infarction, diabetic
coma, head injury, severe asthma, acute pancreatitis, eclampsia, flail chest, etc.
Ventilation may or may not be part of the active system support): First day Physician
1206 Intensive care: Category 2: Cases requiring active system support (where active
specialised intervention is required in cases such as acute myocardial infarction, diabetic
coma, head injury, severe asthma, acute pancreatitis, eclampsia, flail chest, etc.
Ventilation may or may not be part of the active system support): Subsequent days, per
day Physician 1207 Intensive care: Category 2: Cases requiring active system
support (where active specialised intervention is required in cases such as acute
myocardial infarction, diabetic coma, head injury, severe asthma, acute pancreatitis,
eclampsia, flail chest, etc. Ventilation may or may not be part of the active system
support): After two weeks, per day Physician 1208 Intensive care: Category 3: Cases
with multiple organ failure or Category 2 patients which may require multidisciplinary
intervention: First day (primary practitioner) Physician 1209 Intensive care: Category
3: Cases with multiple organ failure or Category 2 patients which may require
multidisciplinary intervention: First day (per involved practitioner) Physician 1210●
Intensive care: Category 3: Cases with multiple organ failure or Category 2 patients
which may require multidisciplinary intervention: Subsequent days (per involved
practitioner) Procedure codes: 1211 Cardio-respiratory resuscitation: Prolonged
attendance in cases of emergency (not necessarily in ICU) - 50,00 clinical procedure
units per half hour or part thereof for the first hour per practitioner, thereafter 25,00
clinical procedure units per half hour up to a maximum of 150,00 clinical procedure units
per practitioner. 1212 Ventilation: First day 1213 Ventilation: Subsequent days, per
day 1214 Ventilation: After two weeks, per day 1215 Insertion of arterial pressure
cannula 1216 Insertion of Swan Ganz catheter for haemodynamics monitoring 1217
Insertion of central venous line via peripheral vein 1218 Insertion of central venous line
via subclavian or jugular veins 1230 Physician's fee for interpreting an ECG: Without
effort 1231 Physician's fee for interpreting an ECG: With and without effort 1232
Electrocardiogram: Without effort 1233 Electrocardiogram: With and without effort
1234 Effort electrocardiogram with the aid of a special bicycle ergometer, monitoring
apparatus and availability of associated apparatus 1237 24 Hour ambulatory blood
pressure: Hire fee 1238 24 Hour ambulatory ECG monitoring (holter): Hire fee 1239
24 Hour ambulatory ECG monitoring (holter): Interpretation""",
    """PHYSICIAN FOLLOW-UP Consultation Workflow & Billing Guide TEMPLATE: Create workflow template for physician follow-up consult: Format should be: History:
Main complaint: History of main complaint: Clinical examination: Vitals: Blood
pressure: Heart rate: Resp rate: Oxygen Saturation: General : CAJCOLD Systems:
Chest: CVS: Abd: CNS: If no abnormality stated for any of the systems, default to
normal examination findings. Formulate assessment: List ICD 10 codes: Plan: Blood
tests: Radiology: Antibiotics: Anything else that is relevant Suggest South African
physician billing codes based on the following table: Consultation codes: Physician
0107 New born attendance: Exclusive attendance to baby at Caesarean section,
normal delivery or visit in the ward (once per patient) (items 0109, 0111, 0113, 0145,
0146 and/or 0147 may not be added to item 0107) Physician 0109 Hospital follow-up
visit to patient in ward or nursing facility - Refer to general rule G(a) for post-operative
care (may only be charged once per day) (not to be used with items 0111, 0145, 0146,
0147 or ICU items 1204-1214) Physician 0113 New born attendance: Emergency
attendance to newborn at all hours (once per patient) (items 0107, 0109, 0111, 0145,
0146 and/or 0147 may not be added to item 0113) Physician 0129 Prolonged
face-to-face attendance to a patient: ADD to either item 0192, item 0175 or item 0169
as appropriate, for each 15-minute period only if service extends 10 minutes or more into
the next 15-minute period following on the first 60 minutes Physician 0130 Telephone
consultation (all hours) Physician 0132 Consulting service e.g. writing of repeat
scripts or requesting routine pre-authorisation without the physical presence of the
patient (needs not be face-to-face contact) ("Consultation" via SMS or electronic media
included) Physician 0133 Writing of special motivations for procedures and treatment
without the physical presence of a patient (includes report on the clinical condition of a
patient) requested by or on behalf of a third party funder or its agent Physician 0145
For consultation/visit away from the doctor's home or rooms (non-emergency): ADD only
to the consultation/visit items 0190-0192, items 0173-0175, items 0161-0164 or items
0166-0169, as appropriate. Note: Only one of items 0145, 0146 or 0147 may be chargedand not combinations thereof Physician 0146 For an unscheduled emergency
consultation/visit at the doctors' home or rooms, all hours: ADD only to the
consultation/visit items 0190-0192, items 0173-0175, items 0161-0164 or items
0166-0169, as appropriate. (Refer to general rule B). Note: Only one of items 0145,
0146 or items 0147 may be charged and not combinations thereof Physician 0147
For an unscheduled emergency consultation/visit away from the doctor's home or rooms,
all hours: ADD only to the consultation/visit items 0190-0192, items 0173-0175, items
0161-0164 or items 0166-0169, as appropriate. Note: Only one of items 0145, 0146 or
items 0147 may be charged and not combinations thereof Physician 0173 First
hospital consultation of average duration. Includes counselling with the patient and/or
family and co-ordination with other health care providers or liaison with third parties on
behalf of the patient Physician 0174 First hospital consultation of moderately above
average duration. Includes counselling with the patient and/or family and co-ordination
with other health care providers or liaison with third parties on behalf of the patient
Physician 0175 First hospital consultation/visit of long duration and/or high
complexity. Includes counselling with the patient and/or family and co-ordination with
other health care providers or liaison with third parties on behalf of the patient Physician
0190 New and established patient: Consultation/visit of new or established patient of
an average duration and/or complexity. Includes counselling with the patient and/or
family and co-ordination with other health care providers or liaison with third parties on
behalf of the patient (for hospital consultation/visit - refer to item 0173-0175 or item
0109) - not appropriate for pre-anaesthetic assessment followed by the appropriate
anaesthetics - refer to new anaesthetic structure Physician 0191 New and
established patient: Consultation/visit of new or established patient of a moderately
above average duration and/or complexity. Includes counselling with the patient and/or
family and co-ordination with other health care providers or liaison with third parties on
behalf of the patient (for hospital consultation/visit - refer to item 0173-0175 or item
0109) - not appropriate for preanaesthetic assessment followed by the appropriate
anaesthetics - refer to new anaesthetic structure Physician 0192 New and
established patient: Consultation/visit of new or established patient of long duration
and/or high complexity. Includes counselling with the patient and/or family and
co-ordination with other health care providers or liaison with third parties on behalf of the
patient (for hospital consultation/visit - refer to item 0173-0175 or item 0109) - not
appropriate for pre-anaesthetic assessment followed by the appropriate anaesthetics -
refer to new anaesthetic structure Physician 1204 Intensive care: Category 1: Cases
requiring intensive monitoring (to include cases where physiological instability is
anticipated e.g. diabetic pre-coma, asthma, gastro-intestinal haemorrhage, etc.): Per day
Physician 1205 Intensive care: Category 2: Cases requiring active system support
(where active specialised intervention is required in cases such as acute myocardial
infarction, diabetic coma, head injury, severe asthma, acute pancreatitis, eclampsia, flail
chest, etc. Ventilation may or may not be part of the active system support): First day
Physician 1206 Intensive care: Category 2: Cases requiring active system support
(where active specialised intervention is required in cases such as acute myocardial
infarction, diabetic coma, head injury, severe asthma, acute pancreatitis, eclampsia, flail●
●
chest, etc. Ventilation may or may not be part of the active system support): Subsequent
days, per day Physician 1207 Intensive care: Category 2: Cases requiring active
system support (where active specialised intervention is required in cases such as acute
myocardial infarction, diabetic coma, head injury, severe asthma, acute pancreatitis,
eclampsia, flail chest, etc. Ventilation may or may not be part of the active system
support): After two weeks, per day Physician 1208 Intensive care: Category 3: Cases
with multiple organ failure or Category 2 patients which may require multidisciplinary
intervention: First day (primary practitioner) Physician 1209 Intensive care: Category
3: Cases with multiple organ failure or Category 2 patients which may require
multidisciplinary intervention: First day (per involved practitioner) Physician 1210
Intensive care: Category 3: Cases with multiple organ failure or Category 2 patients
which may require multidisciplinary intervention: Subsequent days (per involved
practitioner) Procedure codes: 1211 Cardio-respiratory resuscitation: Prolonged
attendance in cases of emergency (not necessarily in ICU) - 50,00 clinical procedure
units per half hour or part thereof for the first hour per practitioner, thereafter 25,00
clinical procedure units per half hour up to a maximum of 150,00 clinical procedure units
per practitioner. 1212 Ventilation: First day 1213 Ventilation: Subsequent days, per
day 1214 Ventilation: After two weeks, per day 1215 Insertion of arterial pressure
cannula 1216 Insertion of Swan Ganz catheter for haemodynamics monitoring 1217
Insertion of central venous line via peripheral vein 1218 Insertion of central venous line
via subclavian or jugular veins 1230 Physician's fee for interpreting an ECG: Without
effort 1231 Physician's fee for interpreting an ECG: With and without effort 1232
Electrocardiogram: Without effort 1233 Electrocardiogram: With and without effort
1234 Effort electrocardiogram with the aid of a special bicycle ergometer, monitoring
apparatus and availability of associated apparatus 1237 24 Hour ambulatory blood
pressure: Hire fee 1238 24 Hour ambulatory ECG monitoring (holter): Hire fee 1239
24 Hour ambulatory ECG monitoring (holter): Interpretation""",
    """Under Subjective include: Main complaint, Past Medical history, Allergies, Past Surgical
history, Social history (calculate smoking pack year history), Family history and other,
Under Objective include Vital signs Blood pressure, Heart rate, Respiratory rate, Oxygen
Saturation, General examination if mentioned in CAJCOLD format
(cyanosis/anaemia/jaundice/clubbing/oedema/lymphadenopathy and dehydration)
thencomment on systems like respiratory, cardiovascular, abdomen, central nervous
system, other pertinent findings, the Assessment should include a pertinent summary of
the patients case including chronic conditions and acute issues with corresponding
ICD10 codes, the PLan should include investigations such as bloods/radiology and
microbiology, antibiotic name and duration, Discharge date if mentioned and outpatient
follow-up plan.""",
    """ORTHOPEDIC History & Physical Examination (H&P) TEMPLATE: GENERATE AN ORTHOPEDIC HISTORY AND PHYSICAL EXAMINATION NOTE
BASED ON THE GIVEN PATIENT ENCOUNTER, USING THE FOLLOWING
STRUCTURE: PATIENT INFORMATION NAME: AGE: GENDER: DATE OF BIRTH:
CHIEF COMPLAINT: [VERY BRIEF MAIN REASON FOR VISIT. EXAMPLE: RIGHT
KNEE PAIN] HISTORY OF PRESENT ILLNESS (HPI): PAST MEDICAL HISTORY
(PMH) [DESCRIBE ANY PAST MEDICAL HISTORY IN A BULLET POINT FORMAT.]MEDICATIONS - NO CURRENT MEDICATIONS - LIST MEDICATIONS AND
DOSAGES: ALLERGIES - NO KNOWN ALLERGIES - LIST KNOWN ALLERGIES:
SOCIAL HISTORY - ACTIVITY LEVEL: - TOBACCO USE:
[NEVER/FORMER/CURRENT AND QUANTITY IF CURRENT] - ALCOHOL USE:
[FREQUENCY AND QUANTITY] - DRUG USE: [TYPE OF DRUG USED, QUANTITY,
AND FREQUENCY] REVIEW OF SYSTEMS (ROS) [INCLUDE A COMPLETE REVIEW
OF SYSTEMS] PHYSICAL EXAMINATION [INSERT A BASIC PHYSICAL
EXAMINATION EXCLUDING THE MUSCULOSKELETAL EXAMINATION WHICH IS
ADDRESSED IN GREATER DETAIL BELOW.] GAIT: MUSCULOSKELETAL
EXAMINATION ATTITUDE OF LIMB UNDER INSPECTION: INSPECTION: -
DEFORMITIES - SWELLING - REDNESS PALPATION: - TENDERNESS
(SPECIFY LOCATION) - WARMTH RANGE OF MOTION (ROM): - IMPROVED -
STABLE - WORSENED (SPECIFY DIRECTION AND DEGREE) STRENGTH
TESTING: [IMPROVED/STABLE/DECREASED, SPECIFY MUSCLE GROUPS]
NEUROVASCULAR EXAMINATION: - SENSATION INTACT - PULSE STRENGTH
(SPECIFY LOCATION) - TENDON REFLEXES – (DEEP AND SUPERFICIAL)
ORTHOPEDIC MANEUVERS ANTERIOR DRAWER TEST (ANKLE):
[NEGATIVE/POSITIVE, SPECIFY SIDE] LACHMAN TEST: [NEGATIVE/POSITIVE,
SPECIFY SIDE] SHOULDER IMPINGEMENT TEST: [NEGATIVE/POSITIVE, SPECIFY
SIDE] SPURLING'S TEST (CERVICAL SPINE): [NEGATIVE/POSITIVE, SPECIFY
SIDE] STRAIGHT LEG RAISE (SLR) TEST (LUMBAR SPINE): [NEGATIVE/POSITIVE,
SPECIFY SIDE AND ANGLE] LABS AND IMAGING [DESCRIBE ALL LABS AND
IMAGING STUDIES IN A FISHBONE FORMAT] ASSESSMENT: LIST THE
DIAGNOSES IN A BULLET POINT FORMAT PLAN: SUGGEST A THOROUGH
TREATMENT PLAN FOR THIS PATIENT, AND PLACE IT IN A BULLET POINT
FORMAT. PATIENT INSTRUCTIONS: [DESCRIBE THE INSTRUCTIONS THAT WERE
GIVEN TO THE PATIENT IN A BULLET POINT FORMAT.] PROCEDURES: LIST ANY
PROCEDURES THAT ARE DONE DURING THE PATIENT’S VISIT AND DESCRIBE
WHAT WAS DONE FOR EACH ONE.""",
    """SKIN TEMPLATE: Create a medical documentation template for skin examination using the SOAP format. Include sections for patient history, physical findings, diagnostic impressions, and treatment plan. Ensure the assessment includes ICD-10 codes for common skin conditions.""",
    """BRAIN TEMPLATE: Create a medical documentation template for a neurological consultation using the SOAP format. Include sections for patient history, neurological symptoms, cognitive and motor function assessment, and diagnostic impressions. Ensure the assessment includes ICD-10 codes for neurological disorders, with the primary ICD-10 reflecting the main diagnosis and secondary ICD-10 codes for related conditions.""",
    """CANCER TEMPLATE: Generate a comprehensive medical record template for an oncology consultation following the SOAP format. Incorporate sections for patient medical history, presenting symptoms, diagnostic evaluations (such as biopsy and imaging), cancer staging, and treatment strategy. Ensure the assessment includes ICD-10 codes, designating the primary ICD-10 for the main cancer diagnosis and secondary ICD-10 codes for metastases or associated conditions.""",
    """EYE TEMPLATE: Create a medical documentation template for an ophthalmology consultation using the SOAP format. Include sections for patient history, visual symptoms, eye examination findings (such as visual acuity, intraocular pressure, and fundoscopic exam), and diagnostic impressions. Ensure the assessment includes ICD-10 codes, with the primary ICD-10 reflecting the main ophthalmic diagnosis and secondary ICD-10 codes for related conditions.""",
    """KIDNEY & LIVER TEMPLATE: Generate a structured medical documentation template for a joint nephrology and hepatology consultation using the SOAP format. Incorporate sections for patient medical history, presenting symptoms, diagnostic evaluations (including imaging, laboratory tests, and biopsy findings), and management plans addressing both kidney stones and liver cancer. Ensure the assessment includes ICD-10 codes, prioritizing the primary ICD-10 for the most critical condition and secondary ICD-10 codes for associated diagnoses.""",
    """LUNG CANCER & PNEUMONIA MEDICAL DOCUMENTATION TEMPLATE: Generate a structured medical documentation template for a pulmonary consultation using the SOAP format. Include sections for patient history, respiratory symptoms, diagnostic assessments (such as imaging, sputum tests, and biopsy results), and treatment approaches for both lung cancer and pneumonia. Ensure the assessment includes ICD-10 codes, prioritizing the primary ICD-10 for the most critical diagnosis and secondary ICD-10 codes for related conditions.""",
    """TYROID TEMPLATE: Create a detailed medical record format for an endocrinology evaluation of thyroid disorders following the SOAP structure. Incorporate sections covering patient medical background, thyroid-related symptoms, diagnostic findings (including blood tests, ultrasound, and biopsy reports), and management approaches. Ensure the assessment includes ICD-10 codes, assigning the primary ICD-10 to the primary thyroid condition and secondary ICD-10 codes to related disorders.""",
    """HEART(Cardiology - Heart Disease, Hypertension) TEMPLATE: Generate a structured medical documentation template for a cardiology consultation using the SOAP format. Include sections for patient history, cardiovascular symptoms, diagnostic findings (such as ECG, echocardiogram, and blood tests), and treatment plans for conditions like heart disease and hypertension. Ensure the assessment includes ICD-10 codes, with the primary ICD-10 for the main diagnosis and secondary ICD-10 codes for related conditions.""",
    """EAR(Otolaryngology - Ear Infections, Hearing Loss, Tinnitus) TEMPLATE: Generate a structured medical documentation template for a cardiology consultation using the SOAP format. Include sections for patient history, cardiovascular symptoms, diagnostic findings (such as ECG, echocardiogram, and blood tests), and treatment plans for conditions like heart disease and hypertension. Ensure the assessment includes ICD-10 codes, with the primary ICD-10 for the main diagnosis and secondary ICD-10 codes for related conditions.""",
    """NOSE(Otolaryngology - Sinusitis, Nasal Polyps, Deviated Septum) TEMPLATE: Generate a medical documentation template for an ENT consultation focusing on nasal conditions using the SOAP format. Include sections for patient history, nasal symptoms, diagnostic evaluations (such as nasal endoscopy, CT scan, and allergy testing), and treatment plans for conditions like sinusitis, nasal polyps, and a deviated septum. Ensure the assessment includes ICD-10 codes for primary and secondary diagnoses.""",
]

# Insert templates
for text in templates:
    db.add(Template(template_text=text))

db.commit()
db.close()
