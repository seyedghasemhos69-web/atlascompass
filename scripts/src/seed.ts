/**
 * Atlas Development Seed
 *
 * Populates the database with realistic Indian hospital data for development
 * and QA. Safe to run multiple times — every insert is idempotent via
 * onConflictDoNothing() keyed on the unique slug (or composite key for join
 * tables). OPD schedule slots (no natural key) are skipped when their parent
 * schedule already has slots.
 *
 * Usage:
 *   pnpm run seed                  # from workspace root
 *   pnpm --filter @workspace/scripts run seed   # from any dir
 *
 * To clear and reseed:
 *   see docs/SEED.md
 */

import { eq, and } from "drizzle-orm";
import { db, pool } from "@workspace/db";
import {
  hospitalsTable,
  departmentsTable,
  facilitiesTable,
  guidesTable,
  medicalKnowledgeTable,
  doctorsTable,
  doctorAffiliationsTable,
  hospitalDepartmentsTable,
  hospitalFacilitiesTable,
  hospitalGuidesTable,
  medicalKnowledgeDepartmentsTable,
  medicalKnowledgeGuidesTable,
  opdSchedulesTable,
  opdScheduleSlotsTable,
  registrationGuidanceTable,
} from "@workspace/db";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function log(msg: string) {
  console.log(`[seed] ${msg}`);
}

/**
 * Insert a row with a `slug` unique constraint. If the slug already exists
 * the insert is skipped and the existing id is returned. Works for any table
 * that has `id: serial` + `slug: text unique`.
 */
async function upsertBySlug<
  TTable extends {
    id: { name: string };
    slug: { name: string };
  },
>(table: TTable, values: Record<string, unknown>, slugValue: string): Promise<number> {
  const rows = await (db as ReturnType<typeof db.insert> extends never ? never : typeof db)
    .insert(table as Parameters<typeof db.insert>[0])
    .values(values as Parameters<ReturnType<typeof db.insert>["values"]>[0])
    .onConflictDoNothing()
    .returning({ id: (table as { id: { name: string } }).id });

  if (rows.length > 0) return (rows[0] as { id: number }).id;

  const existing = await (db as typeof db)
    .select({ id: (table as { id: { name: string } }).id })
    .from(
      table as Parameters<typeof db.select>["extends"] extends never
        ? never
        : Parameters<ReturnType<typeof db.select>["from"]>[0],
    )
    .where(eq(table as { slug: { name: string } } as Parameters<typeof eq>[0], slugValue));
  return (existing[0] as { id: number }).id;
}

// Typed helpers for each entity family — avoids fighting generic variance.

async function upsertHospital(values: typeof hospitalsTable.$inferInsert): Promise<number> {
  const rows = await db
    .insert(hospitalsTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: hospitalsTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: hospitalsTable.id })
    .from(hospitalsTable)
    .where(eq(hospitalsTable.slug, values.slug));
  return r.id;
}

async function upsertDepartment(values: typeof departmentsTable.$inferInsert): Promise<number> {
  const rows = await db
    .insert(departmentsTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: departmentsTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: departmentsTable.id })
    .from(departmentsTable)
    .where(eq(departmentsTable.slug, values.slug));
  return r.id;
}

async function upsertFacility(values: typeof facilitiesTable.$inferInsert): Promise<number> {
  const rows = await db
    .insert(facilitiesTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: facilitiesTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: facilitiesTable.id })
    .from(facilitiesTable)
    .where(eq(facilitiesTable.slug, values.slug));
  return r.id;
}

async function upsertGuide(values: typeof guidesTable.$inferInsert): Promise<number> {
  const rows = await db
    .insert(guidesTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: guidesTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: guidesTable.id })
    .from(guidesTable)
    .where(eq(guidesTable.slug, values.slug));
  return r.id;
}

async function upsertMedicalKnowledge(
  values: typeof medicalKnowledgeTable.$inferInsert,
): Promise<number> {
  const rows = await db
    .insert(medicalKnowledgeTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: medicalKnowledgeTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: medicalKnowledgeTable.id })
    .from(medicalKnowledgeTable)
    .where(eq(medicalKnowledgeTable.slug, values.slug));
  return r.id;
}

async function upsertDoctor(values: typeof doctorsTable.$inferInsert): Promise<number> {
  const rows = await db
    .insert(doctorsTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: doctorsTable.id });
  if (rows.length > 0) return rows[0].id;
  const [r] = await db
    .select({ id: doctorsTable.id })
    .from(doctorsTable)
    .where(eq(doctorsTable.slug, values.slug));
  return r.id;
}

async function upsertOpdSchedule(
  values: typeof opdSchedulesTable.$inferInsert,
): Promise<{ id: number; isNew: boolean }> {
  const rows = await db
    .insert(opdSchedulesTable)
    .values(values)
    .onConflictDoNothing()
    .returning({ id: opdSchedulesTable.id });
  if (rows.length > 0) return { id: rows[0].id, isNew: true };
  const [r] = await db
    .select({ id: opdSchedulesTable.id })
    .from(opdSchedulesTable)
    .where(eq(opdSchedulesTable.slug, values.slug));
  return { id: r.id, isNew: false };
}

// ---------------------------------------------------------------------------
// 1. Hospitals
// ---------------------------------------------------------------------------

async function seedHospitals() {
  log("Seeding hospitals…");

  const hospitals = [
    {
      slug: "apollo-hospitals-chennai",
      name: "Apollo Hospitals, Greams Road",
      hospitalType: "Multi-speciality",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      address: "21 Greams Lane, Off Greams Road, Chennai - 600 006",
      phone: "+91-44-28293333",
      website: "https://www.apollohospitals.com/chennai",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "fortis-hospital-bannerghatta",
      name: "Fortis Hospital, Bannerghatta Road",
      hospitalType: "Multi-speciality",
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "#154/9, Opposite IIM-B, Bannerghatta Road, Bangalore - 560 076",
      phone: "+91-80-66214444",
      website:
        "https://www.fortishealthcare.com/india/hospital/fortis-hospital-bannerghatta-road-bangalore",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "aiims-delhi",
      name: "AIIMS (All India Institute of Medical Sciences), New Delhi",
      hospitalType: "Government Teaching Hospital",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      address: "Sri Aurobindo Marg, Ansari Nagar, New Delhi - 110 029",
      phone: "+91-11-26588500",
      website: "https://www.aiims.edu",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "manipal-hospitals-bangalore",
      name: "Manipal Hospitals, Old Airport Road",
      hospitalType: "Multi-speciality",
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "98 HAL Airport Road, Kodihalli, Bangalore - 560 017",
      phone: "+91-80-25024444",
      website: "https://www.manipalhospitals.com/bangalore",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "medanta-the-medicity",
      name: "Medanta – The Medicity",
      hospitalType: "Multi-speciality",
      city: "Gurugram",
      state: "Haryana",
      country: "India",
      address: "CH Baktawar Singh Road, Sector 38, Gurugram - 122 001",
      phone: "+91-124-4141414",
      website: "https://www.medanta.org",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-02-20"),
    },
    {
      slug: "max-super-speciality-saket",
      name: "Max Super Speciality Hospital, Saket",
      hospitalType: "Multi-speciality",
      city: "New Delhi",
      state: "Delhi",
      country: "India",
      address: "1 & 2 Press Enclave Road, Saket, New Delhi - 110 017",
      phone: "+91-11-26515050",
      website: "https://www.maxhealthcare.in/hospitals/saket",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-01-28"),
    },
    {
      slug: "narayana-health-bangalore",
      name: "Narayana Health (Narayana Hrudayalaya), Bangalore",
      hospitalType: "Multi-speciality",
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      address: "258/A, Bommasandra Industrial Area, Anekal Taluk, Bangalore - 560 099",
      phone: "+91-80-71222222",
      website: "https://www.narayanahealth.org/hospitals/bangalore",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-03-10"),
    },
    {
      slug: "kokilaben-hospital-mumbai",
      name: "Kokilaben Dhirubhai Ambani Hospital",
      hospitalType: "Multi-speciality",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      address: "Four Bungalows, Andheri West, Mumbai - 400 053",
      phone: "+91-22-30999999",
      website: "https://www.kokilabenhospital.com",
      emergencyAvailable: true,
      verified: true,
      lastVerifiedAt: new Date("2025-02-05"),
    },
    {
      slug: "tata-memorial-hospital-mumbai",
      name: "Tata Memorial Hospital",
      hospitalType: "Cancer Centre",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      address: "Dr. E. Borges Road, Parel, Mumbai - 400 012",
      phone: "+91-22-24177000",
      website: "https://tmc.gov.in",
      emergencyAvailable: false,
      verified: true,
      lastVerifiedAt: new Date("2025-01-10"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const h of hospitals) {
    ids[h.slug] = await upsertHospital(h);
    log(`  hospital: ${h.name} (id=${ids[h.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 2. Departments
// ---------------------------------------------------------------------------

async function seedDepartments() {
  log("Seeding departments…");

  const departments = [
    {
      slug: "cardiology",
      name: "Cardiology",
      summary:
        "Diagnosis and treatment of heart and blood vessel disorders, including heart attacks, arrhythmias, and heart failure.",
      overview:
        "The Cardiology department specialises in the medical management of heart disease. Cardiologists evaluate, diagnose, and treat a wide spectrum of conditions affecting the heart and circulatory system — from hypertension and coronary artery disease to complex valve disorders and congenital heart conditions. The department works closely with cardiac surgeons for cases requiring surgical intervention.",
      whatItTreats:
        "Coronary artery disease, heart failure, hypertension, arrhythmias, valvular heart disease, congenital heart defects, cardiomyopathy, pericarditis, peripheral artery disease",
      commonSymptoms:
        "Chest pain or pressure, shortness of breath, palpitations (irregular or rapid heartbeat), swelling in legs or ankles, dizziness or fainting, fatigue on exertion",
      whenToVisit:
        "Visit Cardiology if you experience chest pain or tightness (especially during activity), unexplained shortness of breath, persistent palpitations, a family history of early heart disease, or if your GP has detected a heart murmur or abnormal ECG.",
      commonProcedures:
        "ECG (electrocardiogram), Echocardiogram, Stress test (TMT), Cardiac catheterisation, Coronary angiography, Angioplasty & stenting, Holter monitoring, Pacemaker implantation",
      seoTitle: "Cardiology Department – Heart Disease Diagnosis & Treatment",
      seoDescription:
        "Learn what the Cardiology department treats, common heart conditions, symptoms to watch for, and when to seek a cardiologist in India.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "oncology",
      name: "Oncology",
      summary:
        "Comprehensive cancer care including diagnosis, chemotherapy, targeted therapy, immunotherapy, and survivorship support.",
      overview:
        "The Oncology department provides end-to-end cancer care — from early detection and staging through active treatment and long-term follow-up. Medical oncologists work in multi-disciplinary tumour boards alongside surgical oncologists, radiation oncologists, pathologists, and palliative care specialists to design personalised treatment plans for each patient.",
      whatItTreats:
        "Breast cancer, lung cancer, colorectal cancer, leukaemia, lymphoma, head and neck cancers, gynaecological cancers, prostate cancer, stomach cancer, liver cancer",
      commonSymptoms:
        "Unexplained weight loss, persistent fatigue, a new or changing lump, unexplained bleeding, persistent cough or hoarseness, difficulty swallowing, changes in bowel or bladder habits",
      whenToVisit:
        "Seek oncology consultation if a biopsy or imaging has confirmed or strongly suggests cancer, if you are at high genetic risk (BRCA mutation, strong family history), or if your GP refers you for cancer staging or a second opinion.",
      commonProcedures:
        "Biopsy, PET-CT scan, Chemotherapy infusion, Targeted therapy, Immunotherapy, Bone marrow biopsy, Tumour marker blood tests, Port-a-cath placement",
      seoTitle: "Oncology Department – Cancer Diagnosis & Treatment in India",
      seoDescription:
        "Understand what the Oncology department treats, common cancer symptoms, and what to expect from cancer care at leading Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "neurology",
      name: "Neurology",
      summary:
        "Diagnosis and management of disorders of the brain, spinal cord, nerves, and muscles.",
      overview:
        "The Neurology department evaluates and treats conditions affecting the nervous system — central (brain and spinal cord) and peripheral (nerves and muscles). Neurologists use a combination of clinical assessment, neuroimaging, and electrophysiology to diagnose complex conditions and plan medical management. Surgical cases are referred to the allied Neurosurgery team.",
      whatItTreats:
        "Stroke, epilepsy, migraine, Parkinson's disease, multiple sclerosis, dementia and Alzheimer's disease, Guillain-Barré syndrome, neuropathy, myasthenia gravis, brain tumours (medical management)",
      commonSymptoms:
        "Sudden weakness or numbness on one side of the body, severe or unusual headache, seizures, memory loss, tremors, difficulty speaking or understanding speech, vision changes, loss of balance or coordination",
      whenToVisit:
        "See a neurologist for new or worsening headaches, unexplained seizures, persistent dizziness or vertigo, memory problems, movement disorders, or after a stroke or TIA (mini-stroke).",
      commonProcedures:
        "MRI brain and spine, CT scan, EEG (electroencephalogram), Nerve conduction study / EMG, Lumbar puncture (spinal tap), Carotid Doppler ultrasound, Botulinum toxin injections for migraine",
      seoTitle: "Neurology Department – Brain & Nervous System Disorders",
      seoDescription:
        "Find out what Neurology treats, symptoms that warrant a neurologist visit, and common neurological procedures at Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-01"),
    },
    {
      slug: "orthopaedics",
      name: "Orthopaedics",
      summary:
        "Surgical and non-surgical treatment of bone, joint, ligament, tendon, and muscle conditions.",
      overview:
        "The Orthopaedics department (also written Orthopedics) addresses the full spectrum of musculoskeletal problems — from sports injuries and fractures to degenerative joint disease and spinal disorders. Treatment options span physiotherapy, injections, and minimally invasive arthroscopic procedures through to major reconstructive surgery such as joint replacement.",
      whatItTreats:
        "Fractures, dislocations, osteoarthritis, rheumatoid arthritis (joint aspects), rotator cuff tears, ACL/meniscus injuries, slipped disc, scoliosis, osteoporosis-related fractures, club foot, carpal tunnel syndrome",
      commonSymptoms:
        "Joint pain or swelling, reduced range of motion, back or neck pain, deformity of a limb, numbness or tingling in hands or feet, difficulty walking, pain after injury",
      whenToVisit:
        "Consult Orthopaedics for persistent joint or back pain not responding to conservative treatment, after a fracture or major joint injury, for pre- and post-operative care, or when physiotherapy alone is insufficient.",
      commonProcedures:
        "X-ray, MRI, Arthroscopy (knee, shoulder), Total knee / hip replacement, Fracture fixation (ORIF), Spinal fusion, Platelet-rich plasma (PRP) injection, Physiotherapy planning",
      seoTitle: "Orthopaedics Department – Bone, Joint & Musculoskeletal Care",
      seoDescription:
        "Learn about Orthopaedics, common bone and joint conditions treated, when to see an orthopaedic surgeon, and what procedures to expect.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "general-medicine",
      name: "General Medicine",
      summary:
        "Comprehensive adult medical care covering diagnosis and management of common and complex internal medicine conditions.",
      overview:
        "The General Medicine (Internal Medicine) department serves as the primary point of contact for adult patients presenting with undifferentiated or multi-system illness. Physicians manage a wide range of acute and chronic conditions, coordinate care across specialties, and provide pre-operative medical clearance. For many patients, general medicine is the gateway to more specialised care.",
      whatItTreats:
        "Fever and infections (typhoid, malaria, dengue, tuberculosis), diabetes mellitus, hypertension, thyroid disorders, anaemia, chronic kidney disease, liver disorders, respiratory infections, autoimmune conditions",
      commonSymptoms:
        "Prolonged fever, unexplained fatigue or weight loss, excessive thirst or urination, persistent cough, jaundice, swollen lymph nodes, high blood pressure, elevated blood sugar",
      whenToVisit:
        "See General Medicine for any new illness without a clear cause, routine follow-up for chronic conditions, health check-ups, or when you are unsure which specialist to consult.",
      commonProcedures:
        "Complete blood count, Comprehensive metabolic panel, Thyroid function tests, HbA1c, Urine analysis, Chest X-ray, Blood pressure monitoring, Electrocardiogram",
      seoTitle: "General Medicine Department – Adult Internal Medicine in India",
      seoDescription:
        "Understand what General Medicine (Internal Medicine) treats, common conditions managed, and when to see a general physician at an Indian hospital.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-25"),
    },
    {
      slug: "obstetrics-gynaecology",
      name: "Obstetrics & Gynaecology",
      summary:
        "Complete women's reproductive health care from preconception and pregnancy through to menopause and gynaecological surgery.",
      overview:
        "The Obstetrics & Gynaecology (OB/GYN) department provides comprehensive care for women across all life stages. Obstetricians manage pregnancy, labour, and delivery, while gynaecologists address conditions of the female reproductive system. The department offers routine screenings, fertility consultations, high-risk pregnancy management, and minimally invasive gynaecological surgery.",
      whatItTreats:
        "Pregnancy and antenatal care, high-risk pregnancy, polycystic ovary syndrome (PCOS), endometriosis, uterine fibroids, cervical and ovarian cancer, menstrual disorders, infertility, menopause management, pelvic floor disorders",
      commonSymptoms:
        "Missed or irregular periods, pelvic pain or pressure, abnormal vaginal discharge or bleeding, difficulty conceiving, morning sickness, symptoms of menopause (hot flushes, mood changes)",
      whenToVisit:
        "Visit OB/GYN for pregnancy confirmation and antenatal booking, routine cervical smear (Pap test), evaluation of menstrual irregularities, pelvic pain, fertility concerns, or contraception advice.",
      commonProcedures:
        "Antenatal ultrasound, Pap smear, Colposcopy, Hysteroscopy, Laparoscopy, Amniocentesis, Normal and caesarean delivery, D&C (dilation and curettage), IUD insertion",
      seoTitle: "Obstetrics & Gynaecology – Women's Health in India",
      seoDescription:
        "Explore OB/GYN services in India — pregnancy care, gynaecological conditions, when to see a gynaecologist, and common women's health procedures.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-15"),
    },
    {
      slug: "emergency-medicine",
      name: "Emergency Medicine",
      summary:
        "24/7 immediate assessment and stabilisation of life-threatening and acute conditions.",
      overview:
        "The Emergency Medicine department (Emergency & Trauma Centre) provides round-the-clock care for patients arriving with acute, time-sensitive illness or injury. Emergency physicians are trained to rapidly assess, resuscitate, and stabilise patients before arranging definitive inpatient or operative care. The department operates a triage system so that the most critically ill are seen first.",
      whatItTreats:
        "Chest pain and suspected heart attack (STEMI), stroke, major trauma and road accidents, breathing difficulty, severe allergic reaction (anaphylaxis), poisoning and overdose, high fever with altered consciousness, burns, major fractures, obstetric emergencies",
      commonSymptoms:
        "Sudden severe chest pain, difficulty breathing, loss of consciousness, profuse bleeding, inability to move a limb, severe abdominal pain, high fever with confusion, signs of stroke (FAST: Face drooping, Arm weakness, Speech difficulty, Time to call)",
      whenToVisit:
        "Go directly to Emergency for any condition you believe is immediately life-threatening. Do not call for an appointment — present directly and inform the triage nurse of your chief complaint.",
      commonProcedures:
        "Triage assessment, IV cannulation and fluid resuscitation, ECG and cardiac monitoring, Trauma FAST ultrasound, Intubation and ventilation, Fracture splinting and X-ray, Wound suturing, Blood tests and point-of-care diagnostics",
      seoTitle: "Emergency Medicine – 24/7 Emergency Care in India",
      seoDescription:
        "Learn about emergency department triage, what conditions are treated in Emergency Medicine, and when to go to the emergency room in India.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "gastroenterology",
      name: "Gastroenterology",
      summary:
        "Diagnosis and management of digestive system disorders including the oesophagus, stomach, intestines, liver, and pancreas.",
      overview:
        "The Gastroenterology department specialises in conditions of the gastrointestinal (GI) tract and related organs — liver, gallbladder, and pancreas. Gastroenterologists perform both medical management and endoscopic procedures. The department works closely with GI surgeons and hepatologists for cases requiring surgery or liver transplantation.",
      whatItTreats:
        "Gastroesophageal reflux disease (GERD), peptic ulcer disease, irritable bowel syndrome (IBS), inflammatory bowel disease (Crohn's disease, ulcerative colitis), liver cirrhosis, hepatitis B and C, pancreatitis, gallstones, colorectal cancer screening",
      commonSymptoms:
        "Persistent heartburn or acid reflux, abdominal pain or bloating, blood in stool, change in bowel habits, nausea and vomiting, jaundice (yellowing of skin or eyes), unexplained weight loss, difficulty swallowing",
      whenToVisit:
        "See Gastroenterology for heartburn not controlled by over-the-counter medication, rectal bleeding, persistent abdominal pain, abnormal liver function tests, jaundice, or for colonoscopy screening if you are over 45 or have a family history of bowel cancer.",
      commonProcedures:
        "Upper GI endoscopy (gastroscopy), Colonoscopy, ERCP (endoscopic retrograde cholangiopancreatography), Liver biopsy, Abdominal ultrasound, H. pylori breath test, Capsule endoscopy, Fibroscan (liver stiffness test)",
      seoTitle: "Gastroenterology Department – Digestive Health in India",
      seoDescription:
        "Find out what Gastroenterology treats, when to see a gastroenterologist, and common digestive procedures at Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-20"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const d of departments) {
    ids[d.slug] = await upsertDepartment(d);
    log(`  department: ${d.name} (id=${ids[d.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 3. Facilities
// ---------------------------------------------------------------------------

async function seedFacilities() {
  log("Seeding facilities…");

  const facilities = [
    {
      slug: "emergency-trauma-centre",
      name: "Emergency & Trauma Centre",
      category: "Emergency Services",
      summary:
        "24/7 emergency care and trauma management with dedicated triage, resuscitation bays, and on-call specialist cover.",
      overview:
        "An Emergency & Trauma Centre (ETC) is a dedicated unit providing immediate, round-the-clock care for patients arriving by walk-in or ambulance with acute medical or surgical emergencies. The centre is equipped with resuscitation bays, cardiac monitors, defibrillators, point-of-care diagnostics, and direct links to the operating theatre and ICU.",
      patientInformation:
        "On arrival, inform the reception desk or triage nurse of your chief complaint. A triage nurse will assess your condition using a standard priority scale — the most critically ill are seen first regardless of arrival order. Bring a photo ID and, if available, any recent medical records or a list of current medications. Family members may be asked to wait in the waiting area while initial assessment takes place.",
      seoTitle: "Emergency & Trauma Centre – 24/7 Emergency Care",
      seoDescription:
        "Find out what an Emergency & Trauma Centre provides, what to expect when you arrive, and how triage works at Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "intensive-care-unit",
      name: "Intensive Care Unit (ICU)",
      category: "Critical Care",
      summary:
        "High-dependency critical care unit with continuous monitoring and advanced life support for the most seriously ill patients.",
      overview:
        "The Intensive Care Unit (ICU) — also called the Critical Care Unit — provides advanced monitoring and treatment for patients whose conditions are life-threatening or require close supervision that cannot be provided on a general ward. Patients are cared for by intensivists (critical care specialists) with nurse-to-patient ratios far higher than general wards.",
      patientInformation:
        "ICU admission is typically arranged by the treating doctor, not self-referral. Visiting hours are strictly limited to protect patient rest and infection control — usually two visitors at a time for 15–30 minutes, two to three times a day. Hand hygiene (washing or sanitising hands) is mandatory on entry and exit. Visitors should follow all instructions from nursing staff regarding protective equipment.",
      seoTitle: "Intensive Care Unit (ICU) – Critical Care in Indian Hospitals",
      seoDescription:
        "Understand what an ICU does, which patients need critical care, and what families can expect when a loved one is admitted to the ICU.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "blood-bank",
      name: "Blood Bank",
      category: "Diagnostic & Support Services",
      summary:
        "Licensed blood storage, cross-matching, and component preparation facility serving surgical, trauma, and oncology needs.",
      overview:
        "The Blood Bank collects, tests, processes, and stores blood and blood products (whole blood, packed red cells, platelets, fresh frozen plasma, cryoprecipitate). It serves elective surgical patients, trauma and emergency patients, cancer patients on chemotherapy, and those with blood disorders. All donated blood is screened for HIV, Hepatitis B, Hepatitis C, syphilis, and malaria.",
      patientInformation:
        "For planned surgeries, blood may be cross-matched and reserved in advance. If you need to arrange donor blood, speak to the Blood Bank team — voluntary donors (family or community) are typically accepted after health screening. Patients with thalassemia or sickle cell disease requiring regular transfusions should bring their blood group card and previous transfusion records. Carry a government-issued ID for any blood-related requests.",
      seoTitle: "Blood Bank – Blood Transfusion Services in India",
      seoDescription:
        "Learn what a hospital blood bank does, how blood is tested and stored, and what patients need to know about blood transfusions in India.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-01"),
    },
    {
      slug: "pharmacy",
      name: "Pharmacy",
      category: "Pharmacy & Dispensing",
      summary:
        "In-house dispensing pharmacy providing prescription medications, OTC products, and patient counselling.",
      overview:
        "The hospital pharmacy dispenses prescription medications for inpatients and outpatients, verifies prescriptions, advises on drug interactions, and counsels patients on correct usage, storage, and side effects. Most hospital pharmacies also stock over-the-counter (OTC) products such as wound dressings, diabetic supplies, and mobility aids.",
      patientInformation:
        "Present your prescription (signed by the consulting doctor) and a valid hospital registration slip to the pharmacy counter. Inpatient medications are typically sent directly to the ward. Outpatients should collect their medicines before leaving the hospital to avoid a separate trip. Ask the pharmacist to explain dosage, timing, and any special instructions — do not hesitate to ask about potential side effects or interactions with medicines you already take.",
      seoTitle: "Hospital Pharmacy – Prescription Dispensing in India",
      seoDescription:
        "Find out how the hospital pharmacy works, what to bring when collecting medicines, and how pharmacists counsel patients in Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "radiology-imaging",
      name: "Radiology & Imaging",
      category: "Diagnostic Services",
      summary:
        "Full-service diagnostic imaging including X-ray, CT, MRI, ultrasound, and nuclear medicine.",
      overview:
        "The Radiology & Imaging department uses medical imaging technology to diagnose and monitor disease. Radiologists interpret results and report to the referring clinician. Most hospitals offer digital X-ray (DR/CR), multi-detector CT (including cardiac CT), 1.5T or 3T MRI, colour Doppler ultrasound, fluoroscopy, DEXA (bone density), and in larger centres, PET-CT and nuclear medicine.",
      patientInformation:
        "Bring your doctor's referral slip and any previous imaging studies (X-rays, CDs, or films) for comparison. Fasting instructions vary by procedure — typically 4–6 hours for contrast CT or MRI with contrast; ultrasound of the abdomen usually requires 4–6 hours of fasting and, for pelvic scans, a full bladder. Remove metal jewellery and inform staff if you have any metal implants (pacemaker, joint replacement, cochlear implant) before an MRI. Contrast injections are used for some scans — tell the technologist if you have kidney disease or a prior contrast reaction.",
      seoTitle: "Radiology & Imaging – MRI, CT, Ultrasound, X-ray in India",
      seoDescription:
        "Understand what Radiology & Imaging services offer, how to prepare for different scans, and what to bring for imaging appointments at Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-15"),
    },
    {
      slug: "neonatal-icu",
      name: "Neonatal ICU (NICU)",
      category: "Critical Care",
      summary:
        "Specialised intensive care unit for premature and critically ill newborns, staffed by neonatologists and trained nursing teams.",
      overview:
        "The Neonatal ICU (NICU) provides intensive medical care to newborns who are premature (born before 37 weeks), low birth weight, or born with medical conditions requiring close monitoring and intervention. Equipment includes incubators, ventilators, phototherapy units, and continuous monitoring for heart rate, breathing, and oxygen saturation. Neonatologists lead the team with specially trained NICU nurses.",
      patientInformation:
        "NICU admission is arranged by the paediatrician or obstetrician — parents do not self-refer. Visiting is typically limited to parents (and sometimes one other family member) following strict hand hygiene protocols. Kangaroo care (skin-to-skin contact) is encouraged when the baby's condition allows, as it promotes bonding and recovery. Parents should ask the neonatologist about the care plan, expected milestones, and discharge criteria. Breast milk, if available, is usually given via feeding tube — speak to the lactation consultant for support.",
      seoTitle: "Neonatal ICU (NICU) – Newborn Critical Care in India",
      seoDescription:
        "Learn what a Neonatal ICU (NICU) is, what to expect when your baby is admitted, and how families can support their premature or ill newborn.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "dialysis-unit",
      name: "Dialysis Unit",
      category: "Renal Services",
      summary:
        "Outpatient and inpatient haemodialysis and peritoneal dialysis services for patients with chronic kidney disease or acute kidney injury.",
      overview:
        "The Dialysis Unit provides renal replacement therapy for patients whose kidneys are unable to adequately filter waste products and fluid from the blood. Haemodialysis passes blood through an external machine with a dialyser (artificial kidney); peritoneal dialysis uses the peritoneal membrane of the abdomen as a natural filter. Sessions are typically 3–4 hours, three times a week, though frequency varies by patient need.",
      patientInformation:
        "Bring your dialysis prescription, recent blood test results (urea, creatinine, electrolytes), and your hospital registration card. Wear comfortable, loose-fitting clothing that allows easy access to the arm or the dialysis access site (AV fistula, graft, or catheter). Do not apply lotion, cream, or bandages to the fistula site before arriving. Follow your nephrologist's dietary and fluid restriction advice strictly between sessions. If you experience fever, shivering, or pain at the access site, inform the dialysis nurse immediately before the session begins.",
      seoTitle: "Dialysis Unit – Haemodialysis & Kidney Care in India",
      seoDescription:
        "Understand how dialysis works, what to bring to dialysis sessions, and how to care for your dialysis access site at Indian hospitals.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-03-05"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const f of facilities) {
    ids[f.slug] = await upsertFacility(f);
    log(`  facility: ${f.name} (id=${ids[f.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 4. Guides
// ---------------------------------------------------------------------------

async function seedGuides() {
  log("Seeding guides…");

  const guides = [
    {
      slug: "how-opd-registration-works",
      title: "How OPD Registration Works",
      summary:
        "A step-by-step guide to registering as an outpatient at an Indian hospital — from getting your OPD card to seeing the doctor.",
      content: `## What is OPD?

The Outpatient Department (OPD) is where you see a doctor without being admitted to hospital. Most consultations — first visits, follow-ups, specialist referrals — take place in the OPD.

## Step 1: Arrive at the Registration Counter

On your first visit, head to the OPD Registration counter (usually near the main entrance). At most hospitals, this is open Monday–Saturday, 8 AM–2 PM, though timings vary. Arrive early — queues build up quickly in the morning.

## Step 2: Get Your OPD Card

Present a government-issued photo ID (Aadhaar, PAN, passport, or voter ID). At government hospitals, a nominal registration fee (₹10–₹50) produces an OPD card with a unique patient number. At private hospitals, the process is similar but fees are higher. **Keep this card — you will need it at every visit.**

## Step 3: Choose or Be Assigned a Department

Tell the registration staff which department or specialist you need. If you have a referral letter from your GP or another doctor, hand it over here. At large teaching hospitals (AIIMS, PGI) you will be triaged to the appropriate specialty clinic.

## Step 4: Pay the Consultation Fee

Pay the doctor's consultation fee at the billing counter. At government hospitals this is often very low (₹30–₹100). At private hospitals, specialist fees range from ₹500 to ₹2,000+. Keep your payment receipt — you may need to show it at the department.

## Step 5: Wait at the OPD Clinic

Proceed to the relevant department and give your OPD card and payment receipt to the department nurse or clerk. You will be called in order of the token number or appointment time. Waiting times can range from 30 minutes to several hours at busy hospitals.

## Step 6: See the Doctor

The doctor will review your complaint, examine you, and may order investigations (blood tests, X-rays). Collect any prescriptions before leaving, and note the date of your next appointment or follow-up.

## Tips

- **Carry all previous medical records, test reports, and X-ray films** — doctors can only help you effectively if they have the full picture.
- At busy government hospitals, consider arriving 30–60 minutes before the OPD opens.
- Some hospitals allow online appointments — check the hospital's website or call ahead.`,
      category: "Registration & Navigation",
      status: "published",
      seoTitle: "How OPD Registration Works in India – Step-by-Step Guide",
      seoDescription:
        "Step-by-step guide to registering at an Indian hospital OPD — what to bring, what to pay, and how to navigate the process.",
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "understanding-your-hospital-bill",
      title: "Understanding Your Hospital Bill",
      summary:
        "A plain-language breakdown of hospital billing in India — what each charge means and how to check your bill for errors.",
      content: `## Why Hospital Bills Can Be Confusing

Indian hospital bills list many line items — consultation fees, room charges, investigation charges, procedure charges, pharmacy charges, and sundries. Understanding what each item means helps you verify accuracy and avoid overpaying.

## Common Line Items Explained

**Consultation Fee** — the doctor's fee for the appointment. At private hospitals this is separate from any procedure or investigation.

**Room Charges** — daily charges for the bed (general ward, semi-private room, private room, or ICU). Rates vary widely between hospital types.

**Investigation / Diagnostic Charges** — blood tests, X-rays, CT scans, MRI, ECG, and other diagnostic procedures. Each test is billed separately.

**Procedure / OT Charges** — charges for any procedure performed (endoscopy, surgery, minor procedure in the ward). These often include equipment, disposables, and anaesthesia billed separately.

**Pharmacy / Drug Charges** — medicines dispensed during the stay. You should receive an itemised list — check that medicines you know you received are listed and that you are not charged for items not received.

**Nursing Charges** — some hospitals bill for nursing services separately from room charges.

**Miscellaneous / Sundry Charges** — small consumable items (gloves, syringes, bandages). Review this line carefully as errors sometimes appear here.

## How to Check Your Bill

1. Request an itemised, printed bill before you make the final payment.
2. Compare each item against the doctor's instructions, nursing notes, or investigation reports you were given.
3. Ask for clarification on any item you do not recognise.
4. At government hospitals, verify that rates match the officially notified rate schedule (publicly available at the billing counter).
5. If you have health insurance (Ayushman Bharat, CGHS, private insurance), ensure the insurer's pre-authorised package price is honoured.

## Your Rights

You have the right to an itemised bill. You have the right to question any charge. Hospitals are required by NABH and state government guidelines to display rate cards. Do not hesitate to speak to the billing manager if you find a discrepancy.`,
      category: "Billing & Finance",
      status: "published",
      seoTitle: "Understanding Your Hospital Bill in India – Patient Guide",
      seoDescription:
        "Learn what each charge on an Indian hospital bill means, how to spot errors, and your rights as a patient when disputing a bill.",
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "what-to-bring-for-first-visit",
      title: "What to Bring to Your First Hospital Visit",
      summary:
        "A practical checklist of documents, records, and items to bring when visiting a hospital for the first time.",
      content: `## Identity Documents

- **Government-issued photo ID** (Aadhaar card, PAN card, voter ID, or passport) — required for registration at almost every hospital.
- **Health insurance card** (if applicable) — CGHS book, ECHS card, ESI card, or private insurance card. For cashless claims, your insurer may need to pre-authorise admission.

## Medical Records

- **Previous consultation summaries or discharge summaries** — especially from your GP or a hospital you visited recently for the same complaint.
- **Blood test and investigation reports** — bring originals or good-quality photocopies. For imaging (X-rays, CT, MRI), bring the **CD or films** along with the written report.
- **Current medication list** — a written list of every medicine you take, including over-the-counter supplements and herbal products, with dosage and frequency.
- **Vaccination records** (for paediatric visits).

## Practical Items

- **Cash or UPI-enabled phone** — for registration and consultation fees. Many government hospitals accept only cash at some counters.
- **Small notebook and pen** — to write down the doctor's instructions, diagnosis, and follow-up date.
- **Drinking water and a snack** — waiting times can be long, especially at government hospitals.
- **A trusted companion** — having a family member or friend with you helps you remember instructions, assists with paperwork, and provides support.

## For Specific Situations

- **Fasting**: if your visit may involve a blood test or abdominal ultrasound, fast (no food or water except plain water) for at least 4–6 hours beforehand unless instructed otherwise.
- **Children**: bring the child's immunisation record, any school health card, and a comfort item (toy, water, snack) to reduce anxiety.
- **Elderly patients**: carry a list of known allergies, the contact number of the primary GP, and an emergency contact number.`,
      category: "Registration & Navigation",
      status: "published",
      seoTitle: "What to Bring to a Hospital Visit in India – Patient Checklist",
      seoDescription:
        "Complete checklist of documents, records, and items to bring when visiting an Indian hospital for the first time.",
      lastVerifiedAt: new Date("2025-02-01"),
    },
    {
      slug: "government-vs-private-hospitals",
      title: "Government vs. Private Hospitals in India",
      summary:
        "Key differences between government and private hospitals in India — cost, quality, wait times, and how to choose.",
      content: `## Overview

India has a dual healthcare system: government (public) hospitals funded by central and state governments, and private hospitals run by trusts, corporate chains, or individuals. Both have strengths, and the right choice depends on your condition, financial situation, and location.

## Government Hospitals

**Cost**: Treatment at government hospitals is subsidised or free for below-poverty-line (BPL) patients. Others pay nominal registration and investigation fees — typically ₹10–₹200 for OPD visits and ₹100–₹1,000 for procedures.

**Specialists**: Tertiary government hospitals (AIIMS, PGI Chandigarh, CMC Vellore, NIMHANS) have world-class specialists and handle extremely complex cases. They are often the best option for rare or difficult-to-treat conditions.

**Wait times**: Queue for OPD registration often starts before the hospital opens. Wait times can stretch to several hours. Inpatient admissions may involve waiting lists for elective procedures.

**Infrastructure**: Variable — top central government institutions have modern facilities; district and taluk hospitals may be older and less equipped.

**Ayushman Bharat (PM-JAY)**: Eligible families (lowest 40% of the population) can access free treatment up to ₹5 lakh per year at empanelled government and private hospitals.

## Private Hospitals

**Cost**: Consultation fees range from ₹500 to ₹2,000+ per visit. Procedures, investigations, and room charges are substantially higher than government rates. Bills can rise quickly, especially in the ICU.

**Speed**: Appointments are available the same day or next day. Shorter waiting times, air-conditioned waiting areas, and single-room options are common.

**Insurance**: Most NABH-accredited private hospitals have cashless insurance desk arrangements with major insurers. Confirm empanelment before admission for a planned procedure.

**Quality variation**: Quality varies enormously between a small nursing home and a large NABH-accredited chain. Look for NABH or JCI accreditation when choosing.

## How to Choose

| Factor | Government | Private |
|--------|------------|---------|
| Cost | Low | High |
| Speed of access | Slow | Fast |
| Technology | Variable (excellent at top institutions) | Generally good |
| Insurance coverage | Ayushman Bharat / CGHS / ECHS | Most private insurers |
| Best for | Rare/complex conditions, low budget | Routine speciality care, convenience |

If cost is the primary concern and you are not in an emergency, a government tertiary hospital is often the best value. If time, convenience, or privacy is the priority and you have insurance, a NABH-accredited private hospital may serve you better.`,
      category: "Patient Education",
      status: "published",
      seoTitle: "Government vs. Private Hospitals in India – How to Choose",
      seoDescription:
        "Compare government and private hospitals in India on cost, quality, wait times, and insurance — and find out which is right for you.",
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "preparing-for-specialist-consultation",
      title: "How to Prepare for a Specialist Consultation",
      summary:
        "Practical steps to get the most out of your specialist appointment — what to prepare, what to ask, and how to follow up.",
      content: `## Before Your Appointment

**Gather your records**: Collect all relevant investigation reports (blood tests, imaging, biopsy results), previous consultation notes, and discharge summaries. The more history you bring, the less time is wasted on repeat investigations.

**Write down your symptom history**: Note when the symptoms started, how they have changed over time, what makes them better or worse, and any triggers you have noticed. A clear timeline saves time in the consultation.

**List all current medications**: Write the name, dose, and frequency of every drug you take — including supplements, vitamins, and herbal medicines. This prevents harmful drug interactions.

**List your questions**: Prepare three to five specific questions you want answered. Prioritise — put the most important first in case time runs short.

**Understand your referral**: If your GP has referred you, read the referral letter (ask for a copy). It usually explains why you were referred and what the specialist should focus on.

## During the Consultation

- **Be concise but complete**: Describe your main complaint first, then supporting details. Avoid very long background stories unless the doctor asks.
- **Do not withhold information**: Mention everything — including lifestyle habits, alcohol or tobacco use, and mental health concerns — that might be relevant.
- **Clarify before you leave**: If the doctor uses medical terms you do not understand, ask them to explain in plain language. Ask about the diagnosis, the proposed treatment plan, and what to expect if you follow the plan.
- **Note the next step**: Is a test required? A follow-up appointment? A referral to another specialist? Confirm the timeline.

## Questions to Consider Asking

1. What do you think is causing my symptoms?
2. What investigations do you need, and why?
3. What are my treatment options, and what are the pros and cons of each?
4. How long before I see improvement, and what are the warning signs I should watch for?
5. Who do I contact (and how) if my symptoms worsen before the next appointment?

## After the Appointment

- **Fill the prescription promptly** — do not delay starting medication unless you have specific concerns to resolve with the doctor first.
- **Book follow-up tests or appointments** before leaving the hospital.
- **Share the specialist's notes with your GP** — continuity of care depends on your primary care doctor knowing what the specialist found.`,
      category: "Patient Education",
      status: "published",
      seoTitle: "How to Prepare for a Specialist Consultation in India",
      seoDescription:
        "Get the most from your specialist appointment — what records to bring, questions to ask, and how to follow up effectively.",
      lastVerifiedAt: new Date("2025-02-20"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const g of guides) {
    ids[g.slug] = await upsertGuide(g);
    log(`  guide: ${g.title} (id=${ids[g.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 5. Medical Knowledge
// ---------------------------------------------------------------------------

async function seedMedicalKnowledge() {
  log("Seeding medical knowledge entries…");

  const entries = [
    {
      slug: "complete-blood-count",
      name: "Complete Blood Count (CBC)",
      knowledgeType: "LABORATORY_TEST" as const,
      summary:
        "A routine blood test that measures the cells in your blood — red cells, white cells, and platelets — to screen for a wide range of conditions.",
      overview:
        "The Complete Blood Count (CBC), also called a Full Blood Count (FBC), is one of the most commonly ordered laboratory tests in medicine. It measures the number, size, and quality of the three major cell types in blood: red blood cells (which carry oxygen), white blood cells (which fight infection), and platelets (which help blood clot). Abnormalities in any of these can point to a wide range of conditions — from anaemia and infection to bleeding disorders and certain cancers. The test is routinely ordered as part of health check-ups, before surgery, and to monitor known medical conditions.",
      purpose:
        "CBC is used to screen for anaemia (low red cells or haemoglobin), infection or inflammation (elevated white cells), bleeding disorders (low platelets), and bone marrow problems. It helps doctors diagnose conditions, monitor ongoing treatment (e.g. chemotherapy, treatment for anaemia), and assess overall health.",
      preparation:
        "No special preparation is usually required for a routine CBC. Fasting is generally not necessary. However, if the CBC is being collected alongside other blood tests that require fasting (such as a lipid profile or fasting glucose), you will need to fast for 8–12 hours beforehand. Follow the instructions given by your doctor or the laboratory.",
      howItIsPerformed:
        "A healthcare professional cleans the inside of your elbow with an antiseptic wipe and draws a small amount of blood (usually 2–5 ml) from a vein using a needle and a collection tube. The sample is sent to the laboratory where an automated analyser counts and characterises the cells. Results are typically available within a few hours. The procedure takes less than five minutes and causes minimal discomfort — a brief sharp sensation when the needle is inserted.",
      seoTitle: "Complete Blood Count (CBC) – What It Tests and What Results Mean",
      seoDescription:
        "Learn what a Complete Blood Count (CBC) blood test measures, how to prepare, and what abnormal results may indicate.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "mri-brain",
      name: "MRI Brain",
      knowledgeType: "IMAGING" as const,
      summary:
        "A detailed imaging scan using magnetic fields and radio waves to produce high-resolution pictures of the brain and surrounding structures.",
      overview:
        "Magnetic Resonance Imaging (MRI) of the brain uses a powerful magnetic field and radio waves to generate detailed cross-sectional images of the brain, brainstem, and nearby structures (such as blood vessels and the pituitary gland). Unlike CT scans, MRI does not use ionising radiation, making it particularly valuable for repeated imaging. It provides superior soft-tissue contrast, allowing doctors to detect subtle abnormalities that CT may miss — including early stroke changes, demyelination (as in multiple sclerosis), tumours, and small areas of haemorrhage.",
      purpose:
        "MRI brain is ordered to investigate stroke and TIA, headache (especially new, severe, or unusual), seizures, memory loss and dementia, multiple sclerosis, brain tumours, infections (encephalitis, abscess), hydrocephalus, and abnormalities of the pituitary gland. It is also used to plan neurosurgery and to follow up known conditions.",
      preparation:
        "Remove all metal objects before the scan — jewellery, hairpins, piercings, hearing aids, and watches. Inform the radiographer if you have any metal implants (pacemaker, cochlear implant, certain heart valves, aneurysm clips, joint replacements, or metal fragments in the eye). Most orthopaedic implants are MRI-compatible, but the team needs to verify this. For contrast MRI, a contrast agent (gadolinium) is injected through a vein — inform the team if you have kidney disease or a history of contrast allergy. No fasting is required for non-contrast MRI.",
      howItIsPerformed:
        "You lie on a motorised table that slides into the MRI scanner — a large, cylindrical machine. The scan is loud (knocking and buzzing sounds from the magnetic field gradients) — you will be given earplugs or headphones. You must lie very still; movement blurs the images. The total scan time ranges from 20 to 45 minutes depending on the sequences ordered. For contrast MRI, an IV line is inserted and the contrast agent is injected partway through. The scanner is open at both ends, but if you are claustrophobic, inform the team in advance — an open MRI or mild sedation may be arranged.",
      seoTitle: "MRI Brain – What It Is, How to Prepare, and What It Shows",
      seoDescription:
        "Understand what an MRI brain scan shows, how to prepare, what to expect inside the scanner, and why contrast is sometimes used.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "electrocardiogram-ecg",
      name: "Electrocardiogram (ECG / EKG)",
      knowledgeType: "DIAGNOSTIC_PROCEDURE" as const,
      summary:
        "A quick, non-invasive test that records the electrical activity of the heart to detect rhythm problems, heart attacks, and other cardiac conditions.",
      overview:
        "An Electrocardiogram (ECG, also written EKG from the German Elektrokardiogramm) records the electrical signals generated by the heart with each beat. Ten small sticky electrodes placed on the chest, arms, and legs detect these signals, which are displayed as waves on a graph. The ECG is painless, takes about five minutes, and requires no special equipment beyond the machine and the electrodes. It is one of the most frequently performed cardiac investigations worldwide.",
      purpose:
        "ECG is used to diagnose heart attack (myocardial infarction) and identify the affected area, detect arrhythmias (atrial fibrillation, ventricular tachycardia, heart block), assess the effects of heart medications, evaluate chest pain, palpitations, dizziness, or fainting, screen before surgery, and monitor a pacemaker's function.",
      preparation:
        "No fasting or special preparation is needed. Wear comfortable, loose clothing that allows easy access to the chest, arms, and ankles. Avoid applying lotions or oils to the chest on the day of the test — these reduce electrode adhesion. Inform the technician about any medications you take, as some drugs can affect ECG interpretation.",
      howItIsPerformed:
        "You lie flat on a couch. The technician attaches ten self-adhesive electrode patches — six on the chest (across the sternum and left side) and one on each limb. Wires connect the electrodes to the ECG machine, which records the electrical activity over 10–20 seconds and prints a 12-lead ECG tracing. The procedure is entirely painless. The tracing is sent to a cardiologist or physician for interpretation. Results are often available within minutes at the same visit.",
      seoTitle: "Electrocardiogram (ECG) – What It Is, Preparation & Results",
      seoDescription:
        "Find out what an ECG (electrocardiogram) shows, how to prepare, what the procedure feels like, and what abnormal results may mean.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-01"),
    },
    {
      slug: "blood-pressure-measurement",
      name: "Blood Pressure Measurement",
      knowledgeType: "MEASUREMENT" as const,
      summary:
        "A routine measurement of the force of blood against artery walls, used to detect hypertension and assess cardiovascular risk.",
      overview:
        "Blood pressure (BP) measurement records the force exerted by circulating blood on the walls of the arteries. It is expressed as two numbers: systolic pressure (the higher number, measured when the heart beats) over diastolic pressure (the lower number, measured between beats) — for example, 120/80 mmHg. Normal adult BP is typically below 120/80 mmHg. Consistently elevated readings (hypertension) increase the risk of heart attack, stroke, and kidney disease. BP measurement is one of the most important routine health checks.",
      purpose:
        "BP measurement is used to screen for hypertension (high blood pressure) and hypotension (low blood pressure), monitor the effectiveness of antihypertensive medications, assess cardiovascular risk, detect white-coat hypertension (BP elevated only in clinical settings), evaluate patients presenting with dizziness, headache, chest pain, or shortness of breath, and as part of pre-operative assessment.",
      preparation:
        "Sit quietly for at least 5 minutes before measurement. Avoid caffeine, exercise, and smoking for at least 30 minutes beforehand. Empty your bladder if it is full — a full bladder can raise BP. Sit with your back supported, feet flat on the floor, and the arm being measured at heart level. Do not talk during the reading. If you are taking a home BP reading, follow your doctor's instructions on timing (morning and evening, before or after medication).",
      howItIsPerformed:
        "A cuff is wrapped around the upper arm (or wrist for home monitors) and inflated until it briefly stops blood flow in the artery. The cuff is then slowly deflated while the device listens for or detects the sounds of blood flow returning (Korotkoff sounds for manual, oscillometric for digital devices). The reading takes 1–2 minutes. At least two readings, 1–2 minutes apart, are usually taken; the average is recorded. For ambulatory blood pressure monitoring (ABPM), a portable device is worn for 24 hours to capture readings throughout the day and night.",
      seoTitle: "Blood Pressure Measurement – Normal Ranges, How It's Done",
      seoDescription:
        "Understand how blood pressure is measured, what normal and high readings mean, and how to prepare for an accurate BP measurement.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "colonoscopy",
      name: "Colonoscopy",
      knowledgeType: "DIAGNOSTIC_PROCEDURE" as const,
      summary:
        "A procedure in which a flexible camera is used to examine the inner lining of the large bowel, used to detect polyps, cancer, and inflammatory conditions.",
      overview:
        "Colonoscopy is an endoscopic procedure that allows a gastroenterologist or colorectal surgeon to directly examine the entire lining of the colon (large intestine) and rectum using a thin, flexible, lighted tube with a camera (colonoscope). Images are displayed on a monitor in real time. It is the gold standard investigation for colorectal cancer screening and diagnosis, and allows the doctor to take biopsies or remove polyps (polypectomy) during the same procedure.",
      purpose:
        "Colonoscopy is performed for colorectal cancer screening (recommended from age 45, or earlier with a family history), investigation of rectal bleeding or blood in stool, evaluation of a change in bowel habits, diagnosis of inflammatory bowel disease (Crohn's disease, ulcerative colitis), follow-up after polyp removal, investigation of unexplained iron-deficiency anaemia, and assessment of abdominal pain with suspected bowel cause.",
      preparation:
        "The bowel must be completely empty for the camera to see clearly. You will be given a bowel preparation kit (usually a laxative solution to drink the day before) and specific dietary instructions — typically a low-fibre diet for 1–3 days before the procedure and clear liquids only from the day before. Follow the instructions exactly; incomplete preparation may mean the procedure needs to be repeated. Inform your doctor about all medications you take, especially blood thinners (warfarin, aspirin, clopidogrel) and diabetes medication — dose adjustments may be needed.",
      howItIsPerformed:
        "You will be asked to change into a hospital gown and lie on your left side. An IV line is inserted for sedation (usually a light sedative such as midazolam with or without an analgesic). The colonoscope is gently inserted into the rectum and guided through the entire colon. Air or carbon dioxide is used to inflate the bowel for a clear view. The examination takes 20–40 minutes. You will feel some pressure or mild cramping but should not feel significant pain under sedation. After the procedure you will rest in recovery for 30–60 minutes while the sedation wears off. You must arrange for someone to take you home — do not drive on the day of the procedure.",
      seoTitle: "Colonoscopy – What It Is, Bowel Prep, and What to Expect",
      seoDescription:
        "Find out what colonoscopy is used for, how to prepare (bowel prep), what happens during the procedure, and recovery after colonoscopy.",
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-02-20"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const e of entries) {
    ids[e.slug] = await upsertMedicalKnowledge(e);
    log(`  medical knowledge: ${e.name} (id=${ids[e.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 6. Doctors
// ---------------------------------------------------------------------------

async function seedDoctors() {
  log("Seeding doctors…");

  const doctors = [
    {
      slug: "dr-priya-mehta",
      name: "Dr. Priya Mehta",
      qualification: "MBBS, MD (Cardiology), DM (Cardiology), FACC",
      designation: "Senior Consultant Cardiologist",
      shortBio:
        "Dr. Priya Mehta is a senior interventional cardiologist with over 18 years of experience in managing coronary artery disease, complex angioplasty, and heart failure. She trained at AIIMS New Delhi and completed her fellowship in interventional cardiology at the Cleveland Clinic, USA. She is a Fellow of the American College of Cardiology (FACC) and has authored over 40 peer-reviewed publications.",
      languages: "English, Hindi, Gujarati",
      experienceYears: 18,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "dr-rajesh-kumar",
      name: "Dr. Rajesh Kumar",
      qualification: "MBBS, MD, DM (Cardiology), DNB (Cardiology)",
      designation: "Consultant Cardiologist",
      shortBio:
        "Dr. Rajesh Kumar is a cardiologist specialising in non-invasive cardiac imaging, echocardiography, and management of valvular heart disease. He trained at Maulana Azad Medical College, Delhi, and completed his DM in Cardiology from SGPGIMS, Lucknow. With 12 years of clinical practice, he is experienced in managing cardiac conditions across a wide range of patient demographics.",
      languages: "English, Hindi",
      experienceYears: 12,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "dr-arjun-kapoor",
      name: "Dr. Arjun Kapoor",
      qualification: "MBBS, MD, DM (Cardiology), FACC, FESC",
      designation: "Director & Head of Department – Cardiology",
      shortBio:
        "Dr. Arjun Kapoor is a highly decorated interventional cardiologist with 25 years of experience, specialising in complex coronary interventions, structural heart disease, and TAVR (transcatheter aortic valve replacement). He is a Fellow of the American College of Cardiology (FACC) and the European Society of Cardiology (FESC), and has trained cardiologists across India and Southeast Asia.",
      languages: "English, Hindi, Punjabi",
      experienceYears: 25,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-01-20"),
    },
    {
      slug: "dr-anita-sharma",
      name: "Dr. Anita Sharma",
      qualification: "MBBS, MD (Oncology), DM (Medical Oncology)",
      designation: "Senior Consultant Medical Oncologist",
      shortBio:
        "Dr. Anita Sharma is a medical oncologist with 16 years of experience in the treatment of breast cancer, lung cancer, and gastrointestinal malignancies. She trained at Tata Memorial Hospital, Mumbai, and has expertise in precision oncology, targeted therapy, and immunotherapy protocols. She leads the breast cancer tumour board at her primary institution.",
      languages: "English, Hindi, Marathi",
      experienceYears: 16,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-01-25"),
    },
    {
      slug: "dr-vikram-singh",
      name: "Dr. Vikram Singh",
      qualification: "MBBS, MD, DM (Oncology), MRCP (UK)",
      designation: "Consultant Medical Oncologist",
      shortBio:
        "Dr. Vikram Singh is a medical oncologist specialising in haematological malignancies — leukaemia, lymphoma, and myeloma — as well as solid tumours. He trained at AIIMS Delhi and completed his MRCP from the Royal College of Physicians, UK. He has 14 years of clinical experience and is an active researcher in bone marrow transplantation protocols.",
      languages: "English, Hindi",
      experienceYears: 14,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-01"),
    },
    {
      slug: "dr-nalini-subramanian",
      name: "Dr. Nalini Subramanian",
      qualification: "MBBS, MD (Radiation Oncology), FRCR (UK), DNB",
      designation: "Consultant Radiation Oncologist",
      shortBio:
        "Dr. Nalini Subramanian is a radiation oncologist with 13 years of experience in stereotactic radiosurgery, IMRT, and brachytherapy for head and neck, breast, and gynaecological cancers. She completed her FRCR from the Royal College of Radiologists, UK, and has been instrumental in implementing stereotactic body radiotherapy (SBRT) programmes at two major cancer centres.",
      languages: "English, Tamil, Hindi",
      experienceYears: 13,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-05"),
    },
    {
      slug: "dr-sunita-rao",
      name: "Dr. Sunita Rao",
      qualification: "MBBS, MD (Neurology), DM (Neurology), FIAN",
      designation: "Senior Consultant Neurologist",
      shortBio:
        "Dr. Sunita Rao is a senior neurologist with 20 years of experience in stroke management, epilepsy, and movement disorders. She trained at NIMHANS, Bangalore, and is a Fellow of the Indian Academy of Neurology (FIAN). She established the stroke fast-track programme at her primary hospital and runs a dedicated movement disorder clinic for Parkinson's disease patients.",
      languages: "English, Kannada, Tamil, Hindi",
      experienceYears: 20,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    },
    {
      slug: "dr-arun-nair",
      name: "Dr. Arun Nair",
      qualification: "MBBS, MD (Neurology), DM (Neurology)",
      designation: "Consultant Neurologist",
      shortBio:
        "Dr. Arun Nair is a neurologist specialising in epilepsy, headache disorders, and neuroimmunological conditions such as multiple sclerosis. He trained at SCTIMST, Thiruvananthapuram, and has 10 years of clinical experience. He runs a headache clinic and is an active participant in multicentre epilepsy trials.",
      languages: "English, Malayalam, Hindi, Tamil",
      experienceYears: 10,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-10"),
    },
    {
      slug: "dr-deepak-gupta",
      name: "Dr. Deepak Gupta",
      qualification: "MBBS, MS (Orthopaedics), MCh (Orthopaedics)",
      designation: "Senior Consultant Orthopaedic Surgeon",
      shortBio:
        "Dr. Deepak Gupta is an orthopaedic surgeon with 17 years of experience in joint replacement (hip and knee), arthroscopic surgery, and management of sports injuries. He trained at King George's Medical University, Lucknow, and completed fellowship training in joint replacement at Wrightington Hospital, UK. He has performed over 3,000 knee replacement surgeries.",
      languages: "English, Hindi",
      experienceYears: 17,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-15"),
    },
    {
      slug: "dr-kavitha-krishnan",
      name: "Dr. Kavitha Krishnan",
      qualification: "MBBS, MS (Orthopaedics), DNB (Orthopaedics), FRCS (Orth)",
      designation: "Consultant Orthopaedic & Spine Surgeon",
      shortBio:
        "Dr. Kavitha Krishnan is an orthopaedic and spine surgeon specialising in minimally invasive spine surgery, disc prolapse, and scoliosis correction. She trained at Madras Medical College and completed her FRCS (Orth) from the Royal College of Surgeons of England. With 11 years of experience, she has been recognised for her outcomes in cervical and lumbar spine surgery.",
      languages: "English, Tamil, Kannada, Hindi",
      experienceYears: 11,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "dr-sanjay-patel",
      name: "Dr. Sanjay Patel",
      qualification: "MBBS, MD (General Medicine), DNB",
      designation: "Consultant Physician",
      shortBio:
        "Dr. Sanjay Patel is a general physician with 9 years of experience in managing complex multi-system conditions including diabetes, hypertension, infectious diseases (dengue, typhoid, malaria), and thyroid disorders. He trained at Rajiv Gandhi Government General Hospital, Chennai, and has a special interest in evidence-based tropical medicine.",
      languages: "English, Gujarati, Hindi",
      experienceYears: 9,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-20"),
    },
    {
      slug: "dr-meena-joshi",
      name: "Dr. Meena Joshi",
      qualification: "MBBS, MD (General Medicine), FRCP (Edinburgh)",
      designation: "Senior Consultant Physician",
      shortBio:
        "Dr. Meena Joshi is a senior general physician with 22 years of clinical experience, specialising in complex medical cases involving multiple chronic conditions, inpatient medicine, and pre-operative assessment. She completed her FRCP from the Royal College of Physicians of Edinburgh and previously served as Chief of General Medicine at a 500-bed Delhi hospital.",
      languages: "English, Hindi, Marwari",
      experienceYears: 22,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-01-28"),
    },
    {
      slug: "dr-asha-iyer",
      name: "Dr. Asha Iyer",
      qualification: "MBBS, MS (Obstetrics & Gynaecology), MRCOG (UK), DNB",
      designation: "Senior Consultant Obstetrician & Gynaecologist",
      shortBio:
        "Dr. Asha Iyer is a senior obstetrician and gynaecologist with 19 years of experience, specialising in high-risk pregnancy, laparoscopic gynaecological surgery, and reproductive medicine. She completed her MRCOG from the Royal College of Obstetricians and Gynaecologists, UK, and has been instrumental in reducing maternal mortality rates through evidence-based obstetric protocols.",
      languages: "English, Tamil, Malayalam, Hindi",
      experienceYears: 19,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-15"),
    },
    {
      slug: "dr-ritu-bhatia",
      name: "Dr. Ritu Bhatia",
      qualification: "MBBS, MD (Obstetrics & Gynaecology), DGO",
      designation: "Consultant Gynaecologist",
      shortBio:
        "Dr. Ritu Bhatia is a gynaecologist with 12 years of experience in PCOS management, endometriosis, infertility workup, and minimally invasive gynaecological surgery. She trained at LHMC, New Delhi, and is known for her patient-centred approach to women's reproductive health across all life stages, from adolescence through menopause.",
      languages: "English, Hindi, Punjabi",
      experienceYears: 12,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "dr-mohan-das",
      name: "Dr. Mohan Das",
      qualification: "MBBS, MD (Emergency Medicine), MRCEM (UK)",
      designation: "Emergency Medicine Specialist",
      shortBio:
        "Dr. Mohan Das is an emergency medicine specialist with 11 years of experience in trauma management, resuscitation, and emergency toxicology. He trained at Government Medical College, Kottayam, and completed his MRCEM from the Royal College of Emergency Medicine, UK. He is a certified ATLS instructor and has developed rapid-assessment protocols adopted by multiple hospital emergency departments.",
      languages: "English, Malayalam, Hindi, Tamil",
      experienceYears: 11,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-03-01"),
    },
    {
      slug: "dr-kavita-reddy",
      name: "Dr. Kavita Reddy",
      qualification: "MBBS, MD (Emergency Medicine), MRCEM",
      designation: "Emergency Physician",
      shortBio:
        "Dr. Kavita Reddy is an emergency physician with 8 years of experience in paediatric emergencies, acute stroke management, and polytrauma care. She trained at Osmania Medical College, Hyderabad, and specialises in the acute care of children and adults presenting with critical illness or injury.",
      languages: "English, Telugu, Hindi, Kannada",
      experienceYears: 8,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-05"),
    },
    {
      slug: "dr-suresh-babu",
      name: "Dr. Suresh Babu",
      qualification: "MBBS, MD (Gastroenterology), DM (Gastroenterology), FASGE",
      designation: "Senior Consultant Gastroenterologist",
      shortBio:
        "Dr. Suresh Babu is a senior gastroenterologist and hepatologist with 21 years of experience in advanced endoscopy, inflammatory bowel disease, and liver disease management. He is a Fellow of the American Society for Gastrointestinal Endoscopy (FASGE) and has performed over 10,000 endoscopic procedures. He established the inflammatory bowel disease (IBD) clinic at his primary institution.",
      languages: "English, Tamil, Telugu, Hindi",
      experienceYears: 21,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-02-20"),
    },
    {
      slug: "dr-pooja-verma",
      name: "Dr. Pooja Verma",
      qualification: "MBBS, MD, DM (Gastroenterology), DNB",
      designation: "Consultant Gastroenterologist",
      shortBio:
        "Dr. Pooja Verma is a gastroenterologist with 8 years of clinical experience specialising in liver diseases (NAFLD, cirrhosis, hepatitis), pancreatic disorders, and therapeutic endoscopy. She trained at GB Pant Hospital, New Delhi, and has a particular research interest in non-alcoholic fatty liver disease (NAFLD) in the Indian population.",
      languages: "English, Hindi",
      experienceYears: 8,
      status: "published" as const,
      verified: true,
      lastVerifiedAt: new Date("2025-03-05"),
    },
  ];

  const ids: Record<string, number> = {};
  for (const d of doctors) {
    ids[d.slug] = await upsertDoctor(d);
    log(`  doctor: ${d.name} (id=${ids[d.slug]})`);
  }
  return ids;
}

// ---------------------------------------------------------------------------
// 7. Hospital ↔ Department links
// ---------------------------------------------------------------------------

async function seedHospitalDepartments(
  hospitalIds: Record<string, number>,
  departmentIds: Record<string, number>,
) {
  log("Seeding hospital↔department links…");

  const links = [
    // Apollo Chennai: full spectrum
    { hospital: "apollo-hospitals-chennai", dept: "cardiology" },
    { hospital: "apollo-hospitals-chennai", dept: "oncology" },
    { hospital: "apollo-hospitals-chennai", dept: "neurology" },
    { hospital: "apollo-hospitals-chennai", dept: "orthopaedics" },
    { hospital: "apollo-hospitals-chennai", dept: "general-medicine" },
    { hospital: "apollo-hospitals-chennai", dept: "obstetrics-gynaecology" },
    { hospital: "apollo-hospitals-chennai", dept: "emergency-medicine" },
    { hospital: "apollo-hospitals-chennai", dept: "gastroenterology" },
    // Fortis Bannerghatta
    { hospital: "fortis-hospital-bannerghatta", dept: "cardiology" },
    { hospital: "fortis-hospital-bannerghatta", dept: "neurology" },
    { hospital: "fortis-hospital-bannerghatta", dept: "orthopaedics" },
    { hospital: "fortis-hospital-bannerghatta", dept: "general-medicine" },
    { hospital: "fortis-hospital-bannerghatta", dept: "obstetrics-gynaecology" },
    { hospital: "fortis-hospital-bannerghatta", dept: "emergency-medicine" },
    // AIIMS Delhi: comprehensive including cancer
    { hospital: "aiims-delhi", dept: "cardiology" },
    { hospital: "aiims-delhi", dept: "oncology" },
    { hospital: "aiims-delhi", dept: "neurology" },
    { hospital: "aiims-delhi", dept: "orthopaedics" },
    { hospital: "aiims-delhi", dept: "general-medicine" },
    { hospital: "aiims-delhi", dept: "obstetrics-gynaecology" },
    { hospital: "aiims-delhi", dept: "emergency-medicine" },
    { hospital: "aiims-delhi", dept: "gastroenterology" },
    // Manipal Bangalore
    { hospital: "manipal-hospitals-bangalore", dept: "cardiology" },
    { hospital: "manipal-hospitals-bangalore", dept: "orthopaedics" },
    { hospital: "manipal-hospitals-bangalore", dept: "general-medicine" },
    { hospital: "manipal-hospitals-bangalore", dept: "obstetrics-gynaecology" },
    { hospital: "manipal-hospitals-bangalore", dept: "emergency-medicine" },
    { hospital: "manipal-hospitals-bangalore", dept: "gastroenterology" },
    // Medanta Gurugram
    { hospital: "medanta-the-medicity", dept: "cardiology" },
    { hospital: "medanta-the-medicity", dept: "oncology" },
    { hospital: "medanta-the-medicity", dept: "neurology" },
    { hospital: "medanta-the-medicity", dept: "orthopaedics" },
    { hospital: "medanta-the-medicity", dept: "general-medicine" },
    { hospital: "medanta-the-medicity", dept: "gastroenterology" },
    // Max Saket
    { hospital: "max-super-speciality-saket", dept: "cardiology" },
    { hospital: "max-super-speciality-saket", dept: "neurology" },
    { hospital: "max-super-speciality-saket", dept: "general-medicine" },
    { hospital: "max-super-speciality-saket", dept: "obstetrics-gynaecology" },
    { hospital: "max-super-speciality-saket", dept: "emergency-medicine" },
    { hospital: "max-super-speciality-saket", dept: "gastroenterology" },
    // Narayana Health
    { hospital: "narayana-health-bangalore", dept: "cardiology" },
    { hospital: "narayana-health-bangalore", dept: "neurology" },
    { hospital: "narayana-health-bangalore", dept: "orthopaedics" },
    { hospital: "narayana-health-bangalore", dept: "general-medicine" },
    { hospital: "narayana-health-bangalore", dept: "obstetrics-gynaecology" },
    { hospital: "narayana-health-bangalore", dept: "emergency-medicine" },
    // Kokilaben Mumbai
    { hospital: "kokilaben-hospital-mumbai", dept: "cardiology" },
    { hospital: "kokilaben-hospital-mumbai", dept: "oncology" },
    { hospital: "kokilaben-hospital-mumbai", dept: "neurology" },
    { hospital: "kokilaben-hospital-mumbai", dept: "general-medicine" },
    { hospital: "kokilaben-hospital-mumbai", dept: "obstetrics-gynaecology" },
    { hospital: "kokilaben-hospital-mumbai", dept: "emergency-medicine" },
    { hospital: "kokilaben-hospital-mumbai", dept: "gastroenterology" },
    // Tata Memorial: cancer centre — oncology primary, but with supporting departments
    { hospital: "tata-memorial-hospital-mumbai", dept: "oncology" },
    { hospital: "tata-memorial-hospital-mumbai", dept: "general-medicine" },
    { hospital: "tata-memorial-hospital-mumbai", dept: "gastroenterology" },
  ];

  let inserted = 0;
  for (const { hospital, dept } of links) {
    const hId = hospitalIds[hospital];
    const dId = departmentIds[dept];
    if (!hId || !dId) {
      log(`  WARN: missing id for ${hospital} or ${dept}`);
      continue;
    }
    await db
      .insert(hospitalDepartmentsTable)
      .values({ hospitalId: hId, departmentId: dId })
      .onConflictDoNothing();
    inserted++;
  }
  log(`  ${inserted} hospital↔department links ensured`);
}

// ---------------------------------------------------------------------------
// 8. Hospital ↔ Facility links
// ---------------------------------------------------------------------------

async function seedHospitalFacilities(
  hospitalIds: Record<string, number>,
  facilityIds: Record<string, number>,
) {
  log("Seeding hospital↔facility links…");

  const links = [
    // Apollo Chennai: full suite
    { hospital: "apollo-hospitals-chennai", facility: "emergency-trauma-centre" },
    { hospital: "apollo-hospitals-chennai", facility: "intensive-care-unit" },
    { hospital: "apollo-hospitals-chennai", facility: "blood-bank" },
    { hospital: "apollo-hospitals-chennai", facility: "pharmacy" },
    { hospital: "apollo-hospitals-chennai", facility: "radiology-imaging" },
    { hospital: "apollo-hospitals-chennai", facility: "neonatal-icu" },
    { hospital: "apollo-hospitals-chennai", facility: "dialysis-unit" },
    // Fortis
    { hospital: "fortis-hospital-bannerghatta", facility: "emergency-trauma-centre" },
    { hospital: "fortis-hospital-bannerghatta", facility: "intensive-care-unit" },
    { hospital: "fortis-hospital-bannerghatta", facility: "blood-bank" },
    { hospital: "fortis-hospital-bannerghatta", facility: "pharmacy" },
    { hospital: "fortis-hospital-bannerghatta", facility: "radiology-imaging" },
    { hospital: "fortis-hospital-bannerghatta", facility: "neonatal-icu" },
    // AIIMS
    { hospital: "aiims-delhi", facility: "emergency-trauma-centre" },
    { hospital: "aiims-delhi", facility: "intensive-care-unit" },
    { hospital: "aiims-delhi", facility: "blood-bank" },
    { hospital: "aiims-delhi", facility: "pharmacy" },
    { hospital: "aiims-delhi", facility: "radiology-imaging" },
    { hospital: "aiims-delhi", facility: "neonatal-icu" },
    { hospital: "aiims-delhi", facility: "dialysis-unit" },
    // Manipal
    { hospital: "manipal-hospitals-bangalore", facility: "emergency-trauma-centre" },
    { hospital: "manipal-hospitals-bangalore", facility: "intensive-care-unit" },
    { hospital: "manipal-hospitals-bangalore", facility: "blood-bank" },
    { hospital: "manipal-hospitals-bangalore", facility: "pharmacy" },
    { hospital: "manipal-hospitals-bangalore", facility: "radiology-imaging" },
    { hospital: "manipal-hospitals-bangalore", facility: "neonatal-icu" },
    // Medanta
    { hospital: "medanta-the-medicity", facility: "emergency-trauma-centre" },
    { hospital: "medanta-the-medicity", facility: "intensive-care-unit" },
    { hospital: "medanta-the-medicity", facility: "blood-bank" },
    { hospital: "medanta-the-medicity", facility: "pharmacy" },
    { hospital: "medanta-the-medicity", facility: "radiology-imaging" },
    { hospital: "medanta-the-medicity", facility: "dialysis-unit" },
    // Max Saket
    { hospital: "max-super-speciality-saket", facility: "emergency-trauma-centre" },
    { hospital: "max-super-speciality-saket", facility: "intensive-care-unit" },
    { hospital: "max-super-speciality-saket", facility: "blood-bank" },
    { hospital: "max-super-speciality-saket", facility: "pharmacy" },
    { hospital: "max-super-speciality-saket", facility: "radiology-imaging" },
    { hospital: "max-super-speciality-saket", facility: "neonatal-icu" },
    // Narayana Health
    { hospital: "narayana-health-bangalore", facility: "emergency-trauma-centre" },
    { hospital: "narayana-health-bangalore", facility: "intensive-care-unit" },
    { hospital: "narayana-health-bangalore", facility: "blood-bank" },
    { hospital: "narayana-health-bangalore", facility: "pharmacy" },
    { hospital: "narayana-health-bangalore", facility: "radiology-imaging" },
    { hospital: "narayana-health-bangalore", facility: "dialysis-unit" },
    // Kokilaben
    { hospital: "kokilaben-hospital-mumbai", facility: "emergency-trauma-centre" },
    { hospital: "kokilaben-hospital-mumbai", facility: "intensive-care-unit" },
    { hospital: "kokilaben-hospital-mumbai", facility: "blood-bank" },
    { hospital: "kokilaben-hospital-mumbai", facility: "pharmacy" },
    { hospital: "kokilaben-hospital-mumbai", facility: "radiology-imaging" },
    { hospital: "kokilaben-hospital-mumbai", facility: "neonatal-icu" },
    { hospital: "kokilaben-hospital-mumbai", facility: "dialysis-unit" },
    // Tata Memorial: cancer centre — no NICU, but has radiology, pharmacy, blood bank
    { hospital: "tata-memorial-hospital-mumbai", facility: "blood-bank" },
    { hospital: "tata-memorial-hospital-mumbai", facility: "pharmacy" },
    { hospital: "tata-memorial-hospital-mumbai", facility: "radiology-imaging" },
    { hospital: "tata-memorial-hospital-mumbai", facility: "intensive-care-unit" },
  ];

  let count = 0;
  for (const { hospital, facility } of links) {
    await db
      .insert(hospitalFacilitiesTable)
      .values({ hospitalId: hospitalIds[hospital]!, facilityId: facilityIds[facility]! })
      .onConflictDoNothing();
    count++;
  }
  log(`  ${count} hospital↔facility links ensured`);
}

// ---------------------------------------------------------------------------
// 9. Hospital ↔ Guide links
// ---------------------------------------------------------------------------

async function seedHospitalGuides(
  hospitalIds: Record<string, number>,
  guideIds: Record<string, number>,
) {
  log("Seeding hospital↔guide links…");

  const allGuides = Object.values(guideIds);
  let count = 0;
  for (const hospitalId of Object.values(hospitalIds)) {
    for (const guideId of allGuides) {
      await db.insert(hospitalGuidesTable).values({ hospitalId, guideId }).onConflictDoNothing();
      count++;
    }
  }
  log(`  ${count} hospital↔guide links ensured`);
}

// ---------------------------------------------------------------------------
// 10. Medical Knowledge ↔ Department links
// ---------------------------------------------------------------------------

async function seedMedicalKnowledgeDepartments(
  mkIds: Record<string, number>,
  deptIds: Record<string, number>,
) {
  log("Seeding medical knowledge↔department links…");

  const links = [
    { mk: "complete-blood-count", dept: "general-medicine" },
    { mk: "complete-blood-count", dept: "emergency-medicine" },
    { mk: "complete-blood-count", dept: "oncology" },
    { mk: "mri-brain", dept: "neurology" },
    { mk: "mri-brain", dept: "emergency-medicine" },
    { mk: "electrocardiogram-ecg", dept: "cardiology" },
    { mk: "electrocardiogram-ecg", dept: "emergency-medicine" },
    { mk: "electrocardiogram-ecg", dept: "general-medicine" },
    { mk: "blood-pressure-measurement", dept: "cardiology" },
    { mk: "blood-pressure-measurement", dept: "general-medicine" },
    { mk: "colonoscopy", dept: "gastroenterology" },
    { mk: "colonoscopy", dept: "oncology" },
  ];

  for (const { mk, dept } of links) {
    await db
      .insert(medicalKnowledgeDepartmentsTable)
      .values({ medicalKnowledgeId: mkIds[mk]!, departmentId: deptIds[dept]! })
      .onConflictDoNothing();
  }
  log(`  ${links.length} medical knowledge↔department links ensured`);
}

// ---------------------------------------------------------------------------
// 11. Medical Knowledge ↔ Guide links
// ---------------------------------------------------------------------------

async function seedMedicalKnowledgeGuides(
  mkIds: Record<string, number>,
  guideIds: Record<string, number>,
) {
  log("Seeding medical knowledge↔guide links…");

  const links = [
    { mk: "complete-blood-count", guide: "preparing-for-specialist-consultation" },
    { mk: "complete-blood-count", guide: "what-to-bring-for-first-visit" },
    { mk: "mri-brain", guide: "preparing-for-specialist-consultation" },
    { mk: "electrocardiogram-ecg", guide: "preparing-for-specialist-consultation" },
    { mk: "blood-pressure-measurement", guide: "preparing-for-specialist-consultation" },
    { mk: "blood-pressure-measurement", guide: "what-to-bring-for-first-visit" },
    { mk: "colonoscopy", guide: "preparing-for-specialist-consultation" },
    { mk: "colonoscopy", guide: "what-to-bring-for-first-visit" },
  ];

  for (const { mk, guide } of links) {
    await db
      .insert(medicalKnowledgeGuidesTable)
      .values({ medicalKnowledgeId: mkIds[mk]!, guideId: guideIds[guide]! })
      .onConflictDoNothing();
  }
  log(`  ${links.length} medical knowledge↔guide links ensured`);
}

// ---------------------------------------------------------------------------
// 12. Doctor Affiliations
// ---------------------------------------------------------------------------

async function seedDoctorAffiliations(
  doctorIds: Record<string, number>,
  hospitalIds: Record<string, number>,
  departmentIds: Record<string, number>,
) {
  log("Seeding doctor affiliations…");

  const affiliations: Array<{
    doctorSlug: string;
    hospitalSlug: string;
    departmentSlug: string;
    designation: string;
    isPrimary: boolean;
  }> = [
    // Dr. Priya Mehta — primary at Apollo Chennai
    {
      doctorSlug: "dr-priya-mehta",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "cardiology",
      designation: "Senior Consultant Cardiologist",
      isPrimary: true,
    },
    // Dr. Priya Mehta — visiting at Medanta
    {
      doctorSlug: "dr-priya-mehta",
      hospitalSlug: "medanta-the-medicity",
      departmentSlug: "cardiology",
      designation: "Visiting Senior Consultant Cardiologist",
      isPrimary: false,
    },
    // Dr. Rajesh Kumar — primary at Fortis Bannerghatta
    {
      doctorSlug: "dr-rajesh-kumar",
      hospitalSlug: "fortis-hospital-bannerghatta",
      departmentSlug: "cardiology",
      designation: "Consultant Cardiologist",
      isPrimary: true,
    },
    // Dr. Rajesh Kumar — consulting at Narayana Health
    {
      doctorSlug: "dr-rajesh-kumar",
      hospitalSlug: "narayana-health-bangalore",
      departmentSlug: "cardiology",
      designation: "Consulting Cardiologist",
      isPrimary: false,
    },
    // Dr. Arjun Kapoor — Director at Medanta (primary)
    {
      doctorSlug: "dr-arjun-kapoor",
      hospitalSlug: "medanta-the-medicity",
      departmentSlug: "cardiology",
      designation: "Director & Head of Cardiology",
      isPrimary: true,
    },
    // Dr. Arjun Kapoor — Senior Consultant at Apollo Chennai
    {
      doctorSlug: "dr-arjun-kapoor",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "cardiology",
      designation: "Senior Consultant Cardiologist",
      isPrimary: false,
    },
    // Dr. Anita Sharma — primary at Tata Memorial
    {
      doctorSlug: "dr-anita-sharma",
      hospitalSlug: "tata-memorial-hospital-mumbai",
      departmentSlug: "oncology",
      designation: "Senior Consultant Medical Oncologist",
      isPrimary: true,
    },
    // Dr. Anita Sharma — visiting at Apollo Chennai
    {
      doctorSlug: "dr-anita-sharma",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "oncology",
      designation: "Visiting Oncologist",
      isPrimary: false,
    },
    // Dr. Anita Sharma — visiting at Kokilaben
    {
      doctorSlug: "dr-anita-sharma",
      hospitalSlug: "kokilaben-hospital-mumbai",
      departmentSlug: "oncology",
      designation: "Visiting Senior Consultant Oncologist",
      isPrimary: false,
    },
    // Dr. Vikram Singh — primary at AIIMS
    {
      doctorSlug: "dr-vikram-singh",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "oncology",
      designation: "Consultant Medical Oncologist",
      isPrimary: true,
    },
    // Dr. Vikram Singh — visiting at Tata Memorial
    {
      doctorSlug: "dr-vikram-singh",
      hospitalSlug: "tata-memorial-hospital-mumbai",
      departmentSlug: "oncology",
      designation: "Visiting Consultant Oncologist",
      isPrimary: false,
    },
    // Dr. Nalini Subramanian — primary at Tata Memorial
    {
      doctorSlug: "dr-nalini-subramanian",
      hospitalSlug: "tata-memorial-hospital-mumbai",
      departmentSlug: "oncology",
      designation: "Consultant Radiation Oncologist",
      isPrimary: false,
    },
    // Dr. Nalini Subramanian — visiting at Apollo Chennai
    {
      doctorSlug: "dr-nalini-subramanian",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "oncology",
      designation: "Visiting Radiation Oncologist",
      isPrimary: true,
    },
    // Dr. Sunita Rao — primary at Fortis Bannerghatta
    {
      doctorSlug: "dr-sunita-rao",
      hospitalSlug: "fortis-hospital-bannerghatta",
      departmentSlug: "neurology",
      designation: "Senior Consultant Neurologist",
      isPrimary: true,
    },
    // Dr. Sunita Rao — consulting at Narayana Health
    {
      doctorSlug: "dr-sunita-rao",
      hospitalSlug: "narayana-health-bangalore",
      departmentSlug: "neurology",
      designation: "Consulting Senior Neurologist",
      isPrimary: false,
    },
    // Dr. Arun Nair — primary at AIIMS
    {
      doctorSlug: "dr-arun-nair",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "neurology",
      designation: "Consultant Neurologist",
      isPrimary: true,
    },
    // Dr. Arun Nair — visiting at Max Saket
    {
      doctorSlug: "dr-arun-nair",
      hospitalSlug: "max-super-speciality-saket",
      departmentSlug: "neurology",
      designation: "Visiting Consultant Neurologist",
      isPrimary: false,
    },
    // Dr. Deepak Gupta — primary at Fortis Bannerghatta
    {
      doctorSlug: "dr-deepak-gupta",
      hospitalSlug: "fortis-hospital-bannerghatta",
      departmentSlug: "orthopaedics",
      designation: "Senior Consultant Orthopaedic Surgeon",
      isPrimary: true,
    },
    // Dr. Deepak Gupta — visiting at Manipal
    {
      doctorSlug: "dr-deepak-gupta",
      hospitalSlug: "manipal-hospitals-bangalore",
      departmentSlug: "orthopaedics",
      designation: "Visiting Orthopaedic Surgeon",
      isPrimary: false,
    },
    // Dr. Kavitha Krishnan — primary at Manipal
    {
      doctorSlug: "dr-kavitha-krishnan",
      hospitalSlug: "manipal-hospitals-bangalore",
      departmentSlug: "orthopaedics",
      designation: "Consultant Orthopaedic & Spine Surgeon",
      isPrimary: true,
    },
    // Dr. Kavitha Krishnan — visiting at Narayana Health
    {
      doctorSlug: "dr-kavitha-krishnan",
      hospitalSlug: "narayana-health-bangalore",
      departmentSlug: "orthopaedics",
      designation: "Visiting Spine Surgeon",
      isPrimary: false,
    },
    // Dr. Sanjay Patel — primary at Manipal
    {
      doctorSlug: "dr-sanjay-patel",
      hospitalSlug: "manipal-hospitals-bangalore",
      departmentSlug: "general-medicine",
      designation: "Consultant Physician",
      isPrimary: true,
    },
    // Dr. Meena Joshi — primary at Max Saket
    {
      doctorSlug: "dr-meena-joshi",
      hospitalSlug: "max-super-speciality-saket",
      departmentSlug: "general-medicine",
      designation: "Senior Consultant Physician",
      isPrimary: true,
    },
    // Dr. Meena Joshi — visiting at AIIMS
    {
      doctorSlug: "dr-meena-joshi",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "general-medicine",
      designation: "Visiting Senior Physician",
      isPrimary: false,
    },
    // Dr. Asha Iyer — primary at Manipal
    {
      doctorSlug: "dr-asha-iyer",
      hospitalSlug: "manipal-hospitals-bangalore",
      departmentSlug: "obstetrics-gynaecology",
      designation: "Senior Consultant Obstetrician & Gynaecologist",
      isPrimary: true,
    },
    // Dr. Asha Iyer — visiting at Narayana Health
    {
      doctorSlug: "dr-asha-iyer",
      hospitalSlug: "narayana-health-bangalore",
      departmentSlug: "obstetrics-gynaecology",
      designation: "Visiting Senior Gynaecologist",
      isPrimary: false,
    },
    // Dr. Ritu Bhatia — primary at Max Saket
    {
      doctorSlug: "dr-ritu-bhatia",
      hospitalSlug: "max-super-speciality-saket",
      departmentSlug: "obstetrics-gynaecology",
      designation: "Consultant Gynaecologist",
      isPrimary: true,
    },
    // Dr. Mohan Das — primary at AIIMS
    {
      doctorSlug: "dr-mohan-das",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "emergency-medicine",
      designation: "Emergency Medicine Specialist",
      isPrimary: true,
    },
    // Dr. Kavita Reddy — primary at Kokilaben
    {
      doctorSlug: "dr-kavita-reddy",
      hospitalSlug: "kokilaben-hospital-mumbai",
      departmentSlug: "emergency-medicine",
      designation: "Emergency Physician",
      isPrimary: true,
    },
    // Dr. Kavita Reddy — visiting at Apollo Chennai
    {
      doctorSlug: "dr-kavita-reddy",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "emergency-medicine",
      designation: "Visiting Emergency Physician",
      isPrimary: false,
    },
    // Dr. Suresh Babu — primary at Kokilaben
    {
      doctorSlug: "dr-suresh-babu",
      hospitalSlug: "kokilaben-hospital-mumbai",
      departmentSlug: "gastroenterology",
      designation: "Senior Consultant Gastroenterologist",
      isPrimary: true,
    },
    // Dr. Suresh Babu — visiting at Medanta
    {
      doctorSlug: "dr-suresh-babu",
      hospitalSlug: "medanta-the-medicity",
      departmentSlug: "gastroenterology",
      designation: "Visiting Senior Gastroenterologist",
      isPrimary: false,
    },
    // Dr. Pooja Verma — primary at Max Saket
    {
      doctorSlug: "dr-pooja-verma",
      hospitalSlug: "max-super-speciality-saket",
      departmentSlug: "gastroenterology",
      designation: "Consultant Gastroenterologist",
      isPrimary: true,
    },
  ];

  const ids: Record<string, number> = {};
  let count = 0;
  for (const aff of affiliations) {
    const doctorId = doctorIds[aff.doctorSlug];
    const hospitalId = hospitalIds[aff.hospitalSlug];
    const departmentId = departmentIds[aff.departmentSlug];

    const rows = await db
      .insert(doctorAffiliationsTable)
      .values({
        doctorId: doctorId!,
        hospitalId: hospitalId!,
        departmentId: departmentId!,
        designation: aff.designation,
        isPrimary: aff.isPrimary,
      })
      .onConflictDoNothing()
      .returning({ id: doctorAffiliationsTable.id });

    let affId: number;
    if (rows.length > 0) {
      affId = rows[0].id;
    } else {
      const [existing] = await db
        .select({ id: doctorAffiliationsTable.id })
        .from(doctorAffiliationsTable)
        .where(
          and(
            eq(doctorAffiliationsTable.doctorId, doctorId!),
            eq(doctorAffiliationsTable.hospitalId, hospitalId!),
            eq(doctorAffiliationsTable.departmentId, departmentId!),
          ),
        );
      affId = existing.id;
    }

    // Key: "{doctorSlug}@{hospitalSlug}" for doctor-specific OPD schedules
    const key = `${aff.doctorSlug}@${aff.hospitalSlug}`;
    if (aff.isPrimary || !ids[key]) {
      ids[key] = affId;
    }
    count++;
  }
  log(`  ${count} doctor affiliations ensured`);
  return ids;
}

// ---------------------------------------------------------------------------
// 13. OPD Schedules + Slots
// ---------------------------------------------------------------------------

async function seedOpdSchedules(
  hospitalIds: Record<string, number>,
  departmentIds: Record<string, number>,
  affiliationIds: Record<string, number>,
) {
  log("Seeding OPD schedules…");

  type SlotDef = { dayOfWeek: number; startTime: string; endTime: string };

  const schedules: Array<{
    slug: string;
    hospitalSlug: string;
    departmentSlug?: string;
    affiliationKey?: string;
    title: string;
    registrationRequired: boolean;
    onlineRegistrationAvailable: boolean;
    notes?: string;
    slots: SlotDef[];
  }> = [
    // ---- Apollo Chennai ----
    {
      slug: "opd-apollo-chennai-cardiology",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "cardiology",
      title: "Cardiology OPD – Apollo Hospitals Chennai",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes: "Online appointment booking available via Apollo 24|7 app and website.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "12:00" },
      ],
    },
    {
      slug: "opd-apollo-chennai-dr-priya-mehta",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "cardiology",
      affiliationKey: "dr-priya-mehta@apollo-hospitals-chennai",
      title: "Dr. Priya Mehta – Interventional Cardiology OPD",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Dr. Mehta sees patients by appointment only. Slots fill 2–3 weeks in advance — book early.",
      slots: [
        { dayOfWeek: 1, startTime: "10:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "10:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "10:00", endTime: "12:30" },
      ],
    },
    {
      slug: "opd-apollo-chennai-oncology",
      hospitalSlug: "apollo-hospitals-chennai",
      departmentSlug: "oncology",
      title: "Oncology OPD – Apollo Hospitals Chennai",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "New cancer patients should bring all previous biopsy reports, imaging, and referral letters.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "13:00" },
      ],
    },
    // ---- Fortis Bannerghatta ----
    {
      slug: "opd-fortis-bannerghatta-cardiology",
      hospitalSlug: "fortis-hospital-bannerghatta",
      departmentSlug: "cardiology",
      title: "Cardiology OPD – Fortis Hospital, Bannerghatta Road",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes: "Pre-registration on the Fortis website reduces waiting time at the desk.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "11:00" },
      ],
    },
    {
      slug: "opd-fortis-bannerghatta-dr-rajesh-kumar",
      hospitalSlug: "fortis-hospital-bannerghatta",
      departmentSlug: "cardiology",
      affiliationKey: "dr-rajesh-kumar@fortis-hospital-bannerghatta",
      title: "Dr. Rajesh Kumar – Cardiology OPD (Echocardiography Clinic)",
      registrationRequired: true,
      onlineRegistrationAvailable: false,
      notes: "In-person registration required at the department counter. Arrive by 8:45 AM.",
      slots: [
        { dayOfWeek: 2, startTime: "09:00", endTime: "12:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "12:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "11:30" },
      ],
    },
    // ---- AIIMS Delhi ----
    {
      slug: "opd-aiims-delhi-general-medicine",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "general-medicine",
      title: "General Medicine OPD – AIIMS, New Delhi",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Tokens are issued from 8 AM. Online registration via the AIIMS OPD portal (aiimsnewdelhi.org) is strongly recommended to avoid long queues.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "13:00" },
      ],
    },
    {
      slug: "opd-aiims-delhi-oncology",
      hospitalSlug: "aiims-delhi",
      departmentSlug: "oncology",
      title: "Oncology OPD – AIIMS, New Delhi",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Cancer patients referred from other states should carry a referral letter from a government hospital or a specialist. Bring complete medical records.",
      slots: [
        { dayOfWeek: 1, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "08:30", endTime: "13:00" },
      ],
    },
    // ---- Medanta Gurugram ----
    {
      slug: "opd-medanta-cardiology",
      hospitalSlug: "medanta-the-medicity",
      departmentSlug: "cardiology",
      title: "Cardiology OPD – Medanta, The Medicity",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes: "Medanta offers 24-hour OPD services for certain specialities including cardiology.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "17:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "17:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "17:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "17:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "17:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "13:00" },
      ],
    },
    {
      slug: "opd-medanta-dr-arjun-kapoor",
      hospitalSlug: "medanta-the-medicity",
      departmentSlug: "cardiology",
      affiliationKey: "dr-arjun-kapoor@medanta-the-medicity",
      title: "Dr. Arjun Kapoor – Complex Coronary & Structural Heart OPD",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Appointments with Dr. Kapoor are typically 3–4 weeks in advance. Emergency consultations can be arranged through the department head's office.",
      slots: [
        { dayOfWeek: 1, startTime: "10:00", endTime: "14:00" },
        { dayOfWeek: 3, startTime: "10:00", endTime: "14:00" },
        { dayOfWeek: 5, startTime: "10:00", endTime: "13:00" },
      ],
    },
    // ---- Max Saket ----
    {
      slug: "opd-max-saket-general-medicine",
      hospitalSlug: "max-super-speciality-saket",
      departmentSlug: "general-medicine",
      title: "General Medicine OPD – Max Super Speciality Hospital, Saket",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes: "Walk-in patients accepted before 12 noon. After 12 noon, appointment required.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "14:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "14:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "14:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "14:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "14:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "12:00" },
      ],
    },
    // ---- Manipal Bangalore ----
    {
      slug: "opd-manipal-bangalore-orthopaedics",
      hospitalSlug: "manipal-hospitals-bangalore",
      departmentSlug: "orthopaedics",
      title: "Orthopaedics OPD – Manipal Hospitals, Old Airport Road",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Bring X-rays or previous imaging on CD/film. Physiotherapy referrals are handled within the department.",
      slots: [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:00", endTime: "13:00" },
        { dayOfWeek: 6, startTime: "09:00", endTime: "11:30" },
      ],
    },
    // ---- Kokilaben Mumbai ----
    {
      slug: "opd-kokilaben-gastroenterology",
      hospitalSlug: "kokilaben-hospital-mumbai",
      departmentSlug: "gastroenterology",
      title: "Gastroenterology OPD – Kokilaben Dhirubhai Ambani Hospital",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "Patients requiring colonoscopy must discuss bowel preparation instructions with the team on the day they register.",
      slots: [
        { dayOfWeek: 1, startTime: "09:30", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "09:30", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "09:30", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "09:30", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "09:30", endTime: "13:00" },
      ],
    },
    // ---- Narayana Health ----
    {
      slug: "opd-narayana-cardiology",
      hospitalSlug: "narayana-health-bangalore",
      departmentSlug: "cardiology",
      title: "Cardiology OPD – Narayana Health, Bangalore",
      registrationRequired: true,
      onlineRegistrationAvailable: false,
      notes:
        "Register at the main OPD counter (Ground Floor). The Cardiology OPD operates a token system — arrive early to secure a token.",
      slots: [
        { dayOfWeek: 1, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 2, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 3, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 4, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 5, startTime: "08:30", endTime: "13:00" },
        { dayOfWeek: 6, startTime: "08:30", endTime: "11:00" },
      ],
    },
    // ---- Tata Memorial ----
    {
      slug: "opd-tata-memorial-oncology",
      hospitalSlug: "tata-memorial-hospital-mumbai",
      departmentSlug: "oncology",
      title: "Oncology OPD – Tata Memorial Hospital",
      registrationRequired: true,
      onlineRegistrationAvailable: true,
      notes:
        "New patient registration: arrive at 7:30 AM with all documents. Referred patients from other hospitals or states should carry a referral letter. Bring all biopsy, imaging, and prior treatment records. The OPD can be extremely crowded — plan for a full-day visit.",
      slots: [
        { dayOfWeek: 1, startTime: "08:00", endTime: "14:00" },
        { dayOfWeek: 2, startTime: "08:00", endTime: "14:00" },
        { dayOfWeek: 3, startTime: "08:00", endTime: "14:00" },
        { dayOfWeek: 4, startTime: "08:00", endTime: "14:00" },
        { dayOfWeek: 5, startTime: "08:00", endTime: "14:00" },
      ],
    },
  ];

  for (const sched of schedules) {
    const hospitalId = hospitalIds[sched.hospitalSlug]!;
    const departmentId = sched.departmentSlug ? departmentIds[sched.departmentSlug] : undefined;
    const doctorAffiliationId = sched.affiliationKey
      ? affiliationIds[sched.affiliationKey]
      : undefined;

    const { id: scheduleId, isNew } = await upsertOpdSchedule({
      slug: sched.slug,
      hospitalId,
      departmentId: departmentId ?? null,
      doctorAffiliationId: doctorAffiliationId ?? null,
      title: sched.title,
      registrationRequired: sched.registrationRequired,
      onlineRegistrationAvailable: sched.onlineRegistrationAvailable,
      notes: sched.notes ?? null,
      status: "published",
      verified: true,
      lastVerifiedAt: new Date("2025-01-15"),
    });

    log(`  schedule: ${sched.title} (id=${scheduleId}, new=${isNew})`);

    // Insert slots only if this schedule is newly created (or has no slots yet)
    const existingSlots = await db
      .select({ id: opdScheduleSlotsTable.id })
      .from(opdScheduleSlotsTable)
      .where(eq(opdScheduleSlotsTable.opdScheduleId, scheduleId));

    if (existingSlots.length === 0) {
      await db.insert(opdScheduleSlotsTable).values(
        sched.slots.map((s) => ({
          opdScheduleId: scheduleId,
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
        })),
      );
      log(`    → inserted ${sched.slots.length} slots`);
    } else {
      log(`    → ${existingSlots.length} existing slots kept`);
    }
  }
}

// ---------------------------------------------------------------------------
// 14. Registration Guidance (one per hospital)
// ---------------------------------------------------------------------------

async function seedRegistrationGuidance(hospitalIds: Record<string, number>) {
  log("Seeding registration guidance…");

  const guidances: Array<{
    hospitalSlug: string;
    registrationTiming: string;
    counterLocation: string;
    walkInAllowed: boolean;
    onlineRegistrationAvailable: boolean;
    onlinePortalUrl?: string;
    documentsRequired: string;
    firstVisitInstructions: string;
    followUpVisitInstructions: string;
    patientTips: string;
  }> = [
    {
      hospitalSlug: "apollo-hospitals-chennai",
      registrationTiming:
        "OPD registration is open Monday–Saturday, 7:00 AM – 8:00 PM. Emergency registration is available 24 hours.",
      counterLocation:
        "Main OPD Registration counter on the Ground Floor, near the main entrance (Greams Lane side). Follow the blue 'Registration' floor markers from the entrance.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.apollohospitals.com/book-appointment",
      documentsRequired:
        "Government-issued photo ID (Aadhaar / PAN / Passport / Voter ID), previous medical records or reports (if any), health insurance card (for cashless claims), referral letter from GP (if applicable)",
      firstVisitInstructions:
        "Walk to the Main OPD Registration counter on the Ground Floor. Present your ID to create your patient file and receive a unique Apollo Patient ID (UHID) card. Pay the registration fee at the billing counter and proceed to the department listed on your token. If you have booked online, go directly to the billing counter with your booking confirmation number.",
      followUpVisitInstructions:
        "Carry your Apollo UHID card and the previous doctor's prescription with your next appointment date. Proceed directly to the relevant department reception to collect a token. Follow-up patients are usually called before new registrations during the same session.",
      patientTips:
        "Arrive 30 minutes before your appointment. Parking is available in the basement — use the Greams Road entrance for vehicles. The Apollo 24|7 app allows online booking, report viewing, and teleconsultations — download it before your visit to save time at the registration desk.",
    },
    {
      hospitalSlug: "fortis-hospital-bannerghatta",
      registrationTiming:
        "OPD: Monday–Saturday, 8:00 AM – 6:00 PM. Emergency: 24 hours, 7 days a week.",
      counterLocation:
        "OPD Registration and Billing desk, Ground Floor, main lobby — immediately to the right of the main entrance.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.fortishealthcare.com/book-appointment",
      documentsRequired:
        "Government-issued photo ID, previous investigation reports and imaging (bring original films or CD), health insurance card and pre-authorisation if using cashless insurance",
      firstVisitInstructions:
        "Enter through the main lobby and proceed to the OPD Registration desk on your right. Collect your Fortis Health Card (UHID) and the department token. Pay at the billing counter and go to the department. If you have a Fortis pre-registration confirmation, show it at the billing counter — skip the registration queue.",
      followUpVisitInstructions:
        "Show your Fortis Health Card at the department desk. No re-registration is needed for follow-ups within 30 days of the last visit to the same department. Carry your previous prescription and any new investigation reports.",
      patientTips:
        "The hospital is busy on Monday mornings — mid-week mornings are generally quieter. Paid parking is available in the basement and adjacent lot. Consider calling the hospital helpline (+91-80-66214444) the day before your visit to confirm the doctor's schedule.",
    },
    {
      hospitalSlug: "aiims-delhi",
      registrationTiming:
        "New OPD registrations: Monday–Friday, 8:00 AM – 12:00 noon. Saturday: 8:00 AM – 11:00 AM. Follow-up registrations: same timings. Emergency: 24 hours.",
      counterLocation:
        "OPD block, Ground Floor. New patient counter is at the far end of the main OPD hall — follow the signage from the main gate. Separate follow-up counters are available for registered patients.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.aiimsnewdelhi.org/opd-registration",
      documentsRequired:
        "Aadhaar card or any government photo ID (mandatory for new registration), referral letter from a government hospital or private GP (strongly recommended for specialty OPD), all previous medical records and investigation reports. Ayushman Bharat / PM-JAY card if applicable.",
      firstVisitInstructions:
        "Arrive before 7:30 AM for popular specialities (Cardiology, Neurology, Oncology) — tokens are distributed from 8:00 AM and run out quickly. Present your ID at the new patient counter, pay the nominal OPD fee (₹10–50), and receive a numbered token. Proceed to the relevant department clinic and wait for your token number to be called. Clinics typically run until 1:00 PM.",
      followUpVisitInstructions:
        "Bring your AIIMS OPD booklet (a small brown booklet given at first registration — do not lose it). Present it at the follow-up counter without waiting in the new patient queue. Arrive by 9:00 AM — follow-up tokens also have a daily limit.",
      patientTips:
        "AIIMS OPD is one of the busiest in the world — plan for a full-day visit. Bring food and water. The online registration portal (aiimsnewdelhi.org) allows advance booking for some departments — use it to secure a slot before arriving. Metro station 'AIIMS' (Yellow Line) is directly opposite the hospital, making it the most convenient mode of transport.",
    },
    {
      hospitalSlug: "manipal-hospitals-bangalore",
      registrationTiming: "OPD: Monday–Saturday, 8:00 AM – 6:00 PM. Emergency: 24 hours.",
      counterLocation:
        "Reception and Registration counters are on the Ground Floor of the main building, immediately past the main entrance on Old Airport Road.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.manipalhospitals.com/book-appointment",
      documentsRequired:
        "Government-issued photo ID, previous medical records and investigation reports, health insurance card (for insurance patients — bring pre-authorisation for planned procedures)",
      firstVisitInstructions:
        "Register at the Ground Floor reception. You will receive a unique Manipal Health ID (MHID) card — keep this for all future visits. Pay the registration and consultation fees at the adjacent billing counter. Proceed to the department where you will be given a waiting number.",
      followUpVisitInstructions:
        "Present your MHID card at the department reception. Follow-up consultations within 15 days of the last visit may have a reduced consultation fee — confirm with the billing desk.",
      patientTips:
        "Ample parking is available in the basement and multi-level car park. The hospital is well-served by auto-rickshaws from Halasuru and Indiranagar metro stations. For post-operative follow-ups, visit the specific surgical department — do not go to the general OPD.",
    },
    {
      hospitalSlug: "medanta-the-medicity",
      registrationTiming:
        "OPD registration: 24 hours, 7 days a week (Medanta operates extended OPD hours for key specialities). Emergency: 24 hours.",
      counterLocation:
        "International Patient Services and OPD Registration: Main Lobby, Ground Floor. Multiple registration desks are operational from 7:00 AM to 9:00 PM.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.medanta.org/book-appointment",
      documentsRequired:
        "Government-issued photo ID, referral letter if coming for a second opinion, all previous investigation reports and imaging on CD, health insurance card and pre-authorisation letter (for TPA/insurance patients)",
      firstVisitInstructions:
        "Enter via the main lobby and proceed to the OPD Registration desk. A Patient Relations Executive will assist you with registration, department allocation, and billing. After registration, proceed to the designated OPD floor as indicated on your registration slip.",
      followUpVisitInstructions:
        "Use the dedicated follow-up registration desk (separate queue from new patients). Present your Medanta patient card and your last prescription. Bring new investigation reports for the doctor to review.",
      patientTips:
        "Medanta is a large hospital — allow extra time to navigate between departments. Patient transport (wheelchairs and transport carts) is available inside the premises on request. The Medanta app allows appointment booking, report downloads, and teleconsultations.",
    },
    {
      hospitalSlug: "max-super-speciality-saket",
      registrationTiming:
        "OPD: Monday–Saturday, 8:00 AM – 7:00 PM. Sunday OPD (limited specialities): 9:00 AM – 1:00 PM. Emergency: 24 hours.",
      counterLocation:
        "Main OPD Registration and Billing counter, Ground Floor, near the main entrance (Press Enclave Road side).",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.maxhealthcare.in/book-appointment",
      documentsRequired:
        "Government-issued photo ID, all previous medical reports, health insurance card (Max has a dedicated insurance desk for cashless processing)",
      firstVisitInstructions:
        "Walk-in patients: proceed to the OPD Registration counter on the Ground Floor. After registration, pay at the billing counter and proceed to the department. Online appointment holders: go directly to billing with your confirmation number. Max has separate queues for new registrations and appointment holders.",
      followUpVisitInstructions:
        "Carry your Max UHID card and previous prescription. Go directly to the department reception for your follow-up token. You do not need to queue at the main registration desk for follow-up visits.",
      patientTips:
        "The Saket campus can be congested during peak hours (9–11 AM weekdays). Consider arriving before 9 AM. Parking is available in the hospital campus. The Max app (Max My Health) supports appointment booking and report access.",
    },
    {
      hospitalSlug: "narayana-health-bangalore",
      registrationTiming:
        "OPD: Monday–Saturday, 8:30 AM – 1:00 PM (primary session) and 4:00 PM – 6:00 PM (evening session for some departments). Emergency: 24 hours.",
      counterLocation:
        "OPD Registration counter, Ground Floor, near the main entrance (Bommasandra Industrial Area). Look for the 'OPD Registration' signage from the hospital gate.",
      walkInAllowed: true,
      onlineRegistrationAvailable: false,
      documentsRequired:
        "Government-issued photo ID, Ayushman Bharat / NH Aarogyasri card (if eligible), previous medical records and reports, referral letter from GP",
      firstVisitInstructions:
        "Arrive at the OPD Registration counter. Token distribution begins at 8:30 AM — arrive early for high-demand specialities (Cardiology, Paediatric Cardiac Surgery). Pay the registration fee (nominal at this institution) and proceed to the designated department.",
      followUpVisitInstructions:
        "Bring your NH patient number and previous prescription. Proceed to the follow-up counter (separate from the new registration queue).",
      patientTips:
        "Narayana Health is known for affordable cardiac care — it sees very high patient volumes. Plan for a long wait, especially for Cardiology. The hospital is accessible by auto-rickshaw from Anekal and Bommasandra. Ayushman Bharat-eligible patients should bring their PM-JAY card and a copy of their Aadhaar.",
    },
    {
      hospitalSlug: "kokilaben-hospital-mumbai",
      registrationTiming: "OPD: Monday–Saturday, 8:00 AM – 7:00 PM. Emergency: 24 hours.",
      counterLocation:
        "OPD Registration desks, Ground Floor, Main Lobby (Four Bungalows entrance). Multiple desks for different specialities are labelled clearly.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://www.kokilabenhospital.com/appointments",
      documentsRequired:
        "Government-issued photo ID, health insurance card and pre-authorisation (for cashless claims — Kokilaben is empanelled with most major insurers), previous investigation reports",
      firstVisitInstructions:
        "Walk-in: go to the Main OPD Registration desk in the Ground Floor lobby. You will receive a patient file number (Kokilaben UHID) and billing slip. For online appointment holders: go directly to the billing desk for that department.",
      followUpVisitInstructions:
        "Carry your Kokilaben UHID card and the prescription from your last visit. Use the dedicated follow-up queue at the department reception — no need to visit the main registration desk.",
      patientTips:
        "Valet parking is available at the main entrance. The hospital is accessible by auto-rickshaw and taxi from Andheri West metro station. For insurance-covered procedures, visit the insurance desk on the First Floor before seeing the doctor to ensure pre-authorisation is in place.",
    },
    {
      hospitalSlug: "tata-memorial-hospital-mumbai",
      registrationTiming:
        "OPD: Monday–Friday, 8:00 AM – 1:00 PM. Saturday: 8:00 AM – 12:00 noon. Emergency: 24 hours (cancer-related emergencies).",
      counterLocation:
        "New patient registration is at the General OPD Building, Ground Floor (separate building from the main hospital block). Approach from the Dr. E. Borges Road entrance and follow the 'New Patient Registration' signs.",
      walkInAllowed: true,
      onlineRegistrationAvailable: true,
      onlinePortalUrl: "https://tmc.gov.in/index.php/opd-registration",
      documentsRequired:
        "Government-issued photo ID (mandatory), histopathology (biopsy) report confirming cancer diagnosis (required for new cancer patients), all imaging reports and CDs, referral letter from treating oncologist or government hospital (strongly recommended), Ayushman Bharat / PM-JAY card if eligible (Tata Memorial is an empanelled hospital)",
      firstVisitInstructions:
        "Arrive at 7:30 AM — token distribution starts early and demand is extremely high. The registration fee is nominal (₹10–20). After registration, you will be allocated a clinic within the oncology department. Patient navigation assistants (volunteers in orange uniforms) are available to help — do not hesitate to ask. Plan for a full day — investigations and consultations may be spread across two days for new patients.",
      followUpVisitInstructions:
        "Bring your TMH patient file number and all reports from your last visit and any investigations done since then. Proceed to the follow-up registration window with your documents. Follow-up patients are given priority at designated counters.",
      patientTips:
        "Accommodation is extremely scarce near Tata Memorial during high-demand periods — if travelling from outside Mumbai, book accommodation in advance (Dharavi or Parel areas are closest). The hospital runs a Patient Welfare Fund for financially distressed patients — ask at the Social Work Department (near the main reception) for assistance. Parel railway station (Central Line) is the closest rail connection.",
    },
  ];

  for (const g of guidances) {
    const hospitalId = hospitalIds[g.hospitalSlug]!;

    // Check if guidance already exists for this hospital
    const existing = await db
      .select({ id: registrationGuidanceTable.id })
      .from(registrationGuidanceTable)
      .where(eq(registrationGuidanceTable.hospitalId, hospitalId));

    if (existing.length > 0) {
      log(`  registration guidance: ${g.hospitalSlug} already exists (id=${existing[0].id})`);
      continue;
    }

    const [row] = await db
      .insert(registrationGuidanceTable)
      .values({
        hospitalId,
        opdScheduleId: null,
        registrationTiming: g.registrationTiming,
        counterLocation: g.counterLocation,
        walkInAllowed: g.walkInAllowed,
        onlineRegistrationAvailable: g.onlineRegistrationAvailable,
        onlinePortalUrl: g.onlinePortalUrl ?? null,
        documentsRequired: g.documentsRequired,
        firstVisitInstructions: g.firstVisitInstructions,
        followUpVisitInstructions: g.followUpVisitInstructions,
        patientTips: g.patientTips,
        status: "published",
        verified: true,
        lastVerifiedAt: new Date("2025-01-15"),
      })
      .returning({ id: registrationGuidanceTable.id });
    log(`  registration guidance: ${g.hospitalSlug} (id=${row.id})`);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("=".repeat(60));
  console.log("Atlas development seed starting…");
  console.log("=".repeat(60));

  const hospitalIds = await seedHospitals();
  const departmentIds = await seedDepartments();
  const facilityIds = await seedFacilities();
  const guideIds = await seedGuides();
  const mkIds = await seedMedicalKnowledge();
  const doctorIds = await seedDoctors();

  await seedHospitalDepartments(hospitalIds, departmentIds);
  await seedHospitalFacilities(hospitalIds, facilityIds);
  await seedHospitalGuides(hospitalIds, guideIds);
  await seedMedicalKnowledgeDepartments(mkIds, departmentIds);
  await seedMedicalKnowledgeGuides(mkIds, guideIds);

  const affiliationIds = await seedDoctorAffiliations(doctorIds, hospitalIds, departmentIds);

  await seedOpdSchedules(hospitalIds, departmentIds, affiliationIds);
  await seedRegistrationGuidance(hospitalIds);

  console.log("=".repeat(60));
  console.log("Atlas seed complete.");
  console.log("=".repeat(60));

  await pool.end();
}

main().catch((err) => {
  console.error("[seed] fatal:", err);
  process.exit(1);
});
