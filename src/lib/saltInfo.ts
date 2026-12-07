/**
 * Medicine information per active ingredient (salt key from parseSalt), shown
 * on salt pages and on every product page of that salt.
 *
 * Written from the medicines' approved prescribing information: what the
 * medicine is, its approved uses, how it works, its common side effects and
 * the main precautions. Deliberately general: no doses, no regimens, no
 * claims beyond the label. Every page also says the doctor decides.
 *
 * Keys must match parseSalt(...).key exactly (lower case, salt-form words such
 * as "mesylate" or "sodium" removed, ingredients sorted and joined with "+").
 *
 * Before adding "Medically reviewed by", have the pharmacist review this file
 * and set REVIEWED_BY below.
 */
export type SaltMonograph = {
  /** One or two sentences: what it is and what it treats. */
  summary: string;
  uses: string[];
  howItWorks: string;
  sideEffects: string[];
  precautions: string[];
  /** How it is taken or given (food, swallowing, who gives it, storage). No doses. */
  howToUse?: string;
};

/** Pharmacist who reviewed this file, e.g. "Name, B.Pharm (Reg. No. …)". Empty until reviewed. */
export const REVIEWED_BY = "";

const PREGNANCY =
  "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.";
const BLOOD_TESTS = "Your doctor will check your blood counts regularly during treatment.";
const INFECTION = "Tell your doctor straight away if you get a fever, chills or other signs of infection.";

export const SALT_INFO: Record<string, SaltMonograph> = {
  imatinib: {
    summary:
      "Imatinib is a targeted cancer medicine (a tyrosine kinase inhibitor) taken as a tablet. It is mainly used for chronic myeloid leukaemia (CML) and gastrointestinal stromal tumours (GIST).",
    uses: [
      "Philadelphia chromosome-positive chronic myeloid leukaemia (CML)",
      "Philadelphia chromosome-positive acute lymphoblastic leukaemia (ALL)",
      "Gastrointestinal stromal tumours (GIST), including after surgery",
      "Dermatofibrosarcoma protuberans and some rare blood disorders (such as hypereosinophilic syndrome)",
    ],
    howItWorks:
      "It blocks the abnormal BCR-ABL and KIT proteins that tell cancer cells to keep growing, which slows or stops the growth of the cancer.",
    sideEffects: ["Swelling, especially around the eyes and ankles", "Nausea and vomiting", "Muscle cramps and bone or joint pain", "Diarrhoea", "Skin rash", "Tiredness", "Low blood counts"],
    precautions: [
      "Usually taken with a meal and a large glass of water to reduce stomach upset.",
      "Avoid grapefruit and grapefruit juice; tell your doctor about all other medicines you take, as many interact with imatinib.",
      "Your doctor will check your blood counts and liver function regularly.",
      PREGNANCY,
    ],
    howToUse: "Take it with a meal and a large glass of water, at the same time each day. Swallow the tablet whole.",
  },
  dasatinib: {
    summary:
      "Dasatinib is a targeted cancer medicine (a tyrosine kinase inhibitor) taken as a tablet, used for chronic myeloid leukaemia (CML) and Philadelphia chromosome-positive acute lymphoblastic leukaemia (ALL).",
    uses: [
      "Newly diagnosed Philadelphia chromosome-positive CML in chronic phase",
      "CML that has not responded to, or could not be tolerated with, earlier treatment such as imatinib",
      "Philadelphia chromosome-positive acute lymphoblastic leukaemia (ALL)",
    ],
    howItWorks: "It blocks the BCR-ABL protein and related proteins that drive the growth of leukaemia cells.",
    sideEffects: ["Low blood counts", "Fluid build-up, including around the lungs (pleural effusion)", "Diarrhoea", "Headache", "Skin rash", "Tiredness", "Shortness of breath"],
    precautions: [
      "Tell your doctor at once if you get breathlessness, chest pain or a dry cough.",
      "Antacids should be taken at least 2 hours before or after dasatinib; stomach-acid medicines such as pantoprazole or ranitidine can reduce its effect.",
      "It can increase the risk of bleeding; tell your doctor about any unusual bleeding or bruising.",
      PREGNANCY,
    ],
    howToUse: "Take it at the same time each day, with or without food. Swallow the tablet whole; do not crush or cut it.",
  },
  capecitabine: {
    summary:
      "Capecitabine is an oral chemotherapy tablet used mainly for colorectal (bowel) cancer and breast cancer. In the body it is converted into 5-fluorouracil (5-FU).",
    uses: ["Colon cancer after surgery (adjuvant treatment)", "Advanced or metastatic colorectal cancer", "Advanced or metastatic breast cancer", "Stomach and oesophageal cancer, with other medicines"],
    howItWorks: "It is changed into 5-fluorouracil inside the body, which stops cancer cells from making DNA so they cannot divide and grow.",
    sideEffects: ["Hand-foot syndrome (redness, swelling, peeling or pain on the palms and soles)", "Diarrhoea", "Nausea and vomiting", "Mouth sores", "Tiredness", "Loss of appetite", "Low blood counts"],
    precautions: [
      "Usually taken within 30 minutes after a meal.",
      "Contact your doctor if you have more than 4 loose stools a day, severe vomiting, or painful hand-foot changes; the dose may need to be adjusted.",
      "People who lack the DPD enzyme can have severe side effects; tell your doctor about any earlier reaction to 5-FU.",
      "It can increase the effect of blood thinners such as warfarin.",
      PREGNANCY,
    ],
    howToUse: "Take the tablets within 30 minutes after a meal, swallowed whole with water, following the on-and-off schedule your oncologist gives you.",
  },
  temozolomide: {
    summary:
      "Temozolomide is an oral chemotherapy capsule used to treat brain tumours, mainly glioblastoma and anaplastic astrocytoma.",
    uses: ["Newly diagnosed glioblastoma, given with radiotherapy and then on its own", "Anaplastic astrocytoma and other gliomas that have come back or grown"],
    howItWorks: "It is an alkylating agent: it damages the DNA of cancer cells so that they cannot divide.",
    sideEffects: ["Nausea and vomiting", "Tiredness", "Constipation", "Headache", "Loss of appetite", "Hair loss", "Low blood counts"],
    precautions: [
      "Swallow the capsules whole; do not open or chew them. Usually taken on an empty stomach.",
      BLOOD_TESTS,
      "During treatment with radiotherapy, doctors often give a medicine to prevent a type of pneumonia (PCP).",
      PREGNANCY,
    ],
    howToUse: "Swallow the capsules whole with a glass of water on an empty stomach, at the same time each day. Do not open or chew them.",
  },
  abiraterone: {
    summary:
      "Abiraterone is a hormone therapy tablet for advanced prostate cancer. It is taken together with a steroid such as prednisolone.",
    uses: ["Metastatic castration-resistant prostate cancer", "Newly diagnosed high-risk metastatic hormone-sensitive prostate cancer"],
    howItWorks: "It blocks the CYP17 enzyme that the body needs to make testosterone, which prostate cancer cells use to grow.",
    sideEffects: ["Swelling of the legs and feet", "Low potassium", "High blood pressure", "Joint pain", "Hot flushes", "Raised liver enzymes", "Urinary tract infection"],
    precautions: [
      "Take on an empty stomach (no food for at least 2 hours before and 1 hour after); food greatly increases how much is absorbed.",
      "Your blood pressure, potassium and liver function will be checked regularly.",
      "Do not stop the steroid (prednisolone) on your own.",
      "Women who are or may become pregnant should not handle the tablets without gloves.",
    ],
    howToUse: "Take it on an empty stomach (no food for 2 hours before and 1 hour after), swallowed whole with water, together with the steroid your doctor prescribes.",
  },
  enzalutamide: {
    summary: "Enzalutamide is a hormone therapy (androgen receptor inhibitor) taken by mouth for prostate cancer.",
    uses: [
      "Metastatic castration-resistant prostate cancer",
      "Non-metastatic castration-resistant prostate cancer at high risk of spreading",
      "Metastatic hormone-sensitive prostate cancer",
    ],
    howItWorks: "It blocks the androgen receptor, so testosterone can no longer signal prostate cancer cells to grow.",
    sideEffects: ["Tiredness and weakness", "Hot flushes", "High blood pressure", "Falls and fractures", "Joint and back pain", "Decreased appetite", "Headache"],
    precautions: [
      "Tell your doctor if you have ever had a seizure (fit); enzalutamide can rarely cause seizures.",
      "It interacts with many medicines; tell your doctor about everything you take.",
      "Your blood pressure will be checked during treatment.",
      "It is usually used along with medicine or surgery that lowers testosterone.",
    ],
    howToUse: "Take it at the same time each day, with or without food. Swallow it whole with water.",
  },
  leuprolide: {
    summary:
      "Leuprolide (leuprorelin) is a hormone injection that lowers testosterone or oestrogen. It is mainly used for prostate cancer and also for some hormone-related conditions.",
    uses: ["Advanced prostate cancer", "Some hormone-sensitive breast cancers in pre-menopausal women", "Endometriosis and uterine fibroids", "Early (central precocious) puberty in children"],
    howItWorks:
      "It acts on the pituitary gland; after a short initial rise, it switches off the hormone signal so testosterone (or oestrogen) levels fall to very low levels.",
    sideEffects: ["Hot flushes and sweating", "Pain or redness at the injection site", "Tiredness", "Reduced sex drive", "Mood changes", "Bone thinning with long-term use"],
    precautions: [
      "Symptoms can briefly get worse in the first weeks (tumour flare); your doctor may give another medicine to prevent this.",
      "Long-term use can affect bone density, blood sugar and heart health, which your doctor may monitor.",
      "Different leuprolide products are given at different intervals; follow the schedule your doctor sets.",
    ],
    howToUse: "Given as an injection under the skin or into a muscle by a doctor or nurse, at intervals that depend on the product.",
  },
  paclitaxel: {
    summary:
      "Paclitaxel is a chemotherapy medicine (a taxane) given as an infusion into a vein. It is used for breast, ovarian, lung and several other cancers.",
    uses: ["Breast cancer", "Ovarian cancer", "Non-small cell lung cancer", "AIDS-related Kaposi sarcoma", "Other cancers such as stomach, cervical, and head and neck cancer, as decided by the oncologist"],
    howItWorks: "It stops the cell's internal scaffolding (microtubules) from breaking down, so cancer cells cannot divide.",
    sideEffects: ["Hair loss", "Low blood counts and higher risk of infection", "Numbness or tingling in the hands and feet", "Muscle and joint pain", "Nausea", "Mouth sores", "Allergic reactions during the infusion"],
    precautions: [
      "Given in hospital. Medicines are given beforehand to prevent allergic reactions.",
      BLOOD_TESTS,
      "Tell your doctor if numbness or tingling makes it hard to walk or use your hands.",
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein by trained staff in a hospital or day-care centre, after medicines that prevent allergic reactions.",
  },
  docetaxel: {
    summary: "Docetaxel is a chemotherapy medicine (a taxane) given as an infusion into a vein for breast, lung, prostate and some other cancers.",
    uses: ["Breast cancer", "Non-small cell lung cancer", "Metastatic prostate cancer", "Stomach cancer", "Head and neck cancer"],
    howItWorks: "It blocks the breakdown of microtubules inside cells, stopping cancer cells from dividing.",
    sideEffects: ["Low white blood cell counts and risk of infection", "Hair loss", "Fluid retention and swelling", "Nail changes", "Mouth sores", "Numbness or tingling", "Diarrhoea", "Tiredness"],
    precautions: [
      "Given in hospital. A steroid is usually taken before each dose to reduce fluid retention and allergic reactions.",
      "Your liver function and blood counts are checked before each cycle.",
      INFECTION,
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein in a hospital or day-care centre. A steroid is usually taken before each dose.",
  },
  gemcitabine: {
    summary: "Gemcitabine is a chemotherapy medicine given as an infusion into a vein, used for pancreatic, lung, breast, ovarian and bladder cancer.",
    uses: ["Pancreatic cancer", "Non-small cell lung cancer", "Breast cancer", "Ovarian cancer", "Bladder cancer", "Bile duct and gallbladder cancer"],
    howItWorks: "It is an antimetabolite: it is built into the DNA of dividing cells and stops cancer cells from copying their DNA.",
    sideEffects: ["Low blood counts", "Flu-like symptoms and fever", "Nausea and vomiting", "Skin rash", "Swelling of the ankles", "Tiredness"],
    precautions: [BLOOD_TESTS, "Your liver and kidney function will also be checked.", "Tell your doctor about new breathlessness or cough.", PREGNANCY],
    howToUse: "Given as an infusion into a vein by trained staff in a hospital or day-care centre.",
  },
  oxaliplatin: {
    summary: "Oxaliplatin is a platinum chemotherapy given as an infusion, mainly used for colorectal (bowel) cancer.",
    uses: ["Colon cancer after surgery", "Advanced colorectal cancer, usually with 5-FU or capecitabine", "Stomach and pancreatic cancer, as decided by the oncologist"],
    howItWorks: "It binds to the DNA of cancer cells and forms cross-links that stop the cells from dividing.",
    sideEffects: ["Tingling or numbness in the hands, feet and around the mouth, often set off by cold", "Nausea and vomiting", "Diarrhoea", "Low blood counts", "Tiredness"],
    precautions: [
      "For a few days after each dose, avoid cold drinks, ice and touching cold objects, which can trigger tingling or throat tightness.",
      "Tell your doctor if numbness lasts between cycles or affects daily tasks.",
      "Allergic reactions can occur during the infusion.",
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein in a hospital or day-care centre, usually together with other chemotherapy.",
  },
  cisplatin: {
    summary: "Cisplatin is a platinum chemotherapy given as an infusion into a vein for many solid cancers.",
    uses: ["Testicular cancer", "Ovarian cancer", "Bladder cancer", "Lung cancer", "Head and neck cancer", "Cervical and oesophageal cancer"],
    howItWorks: "It binds to the DNA of cancer cells and stops them from dividing.",
    sideEffects: ["Nausea and vomiting", "Kidney damage", "Ringing in the ears or hearing loss", "Numbness or tingling", "Low blood counts", "Low magnesium and potassium"],
    precautions: [
      "Given with plenty of fluids into a vein to protect the kidneys; kidney function is checked before each dose.",
      "Anti-sickness medicines are given before treatment.",
      "Tell your doctor about any change in hearing.",
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein in hospital, with extra fluids before and after to protect the kidneys.",
  },
  doxorubicin: {
    summary: "Doxorubicin is a chemotherapy medicine (an anthracycline) given into a vein, used for breast cancer, lymphomas, leukaemias, sarcomas and other cancers.",
    uses: ["Breast cancer", "Hodgkin and non-Hodgkin lymphoma", "Acute leukaemias", "Soft tissue and bone sarcomas", "Bladder, ovarian, stomach and other cancers"],
    howItWorks: "It gets between the strands of DNA and blocks the enzyme topoisomerase II, stopping cancer cells from copying their DNA.",
    sideEffects: ["Hair loss", "Nausea and vomiting", "Mouth sores", "Low blood counts", "Red-coloured urine for a day or two after each dose (harmless)", "Tiredness"],
    precautions: [
      "It can weaken the heart, so there is a limit on the total lifetime dose; your doctor will check your heart before and during treatment.",
      "Tell the nurse at once if you feel pain or burning at the drip site.",
      BLOOD_TESTS,
      PREGNANCY,
    ],
    howToUse: "Given into a vein by trained staff in a hospital or day-care centre.",
  },
  cyclophosphamide: {
    summary: "Cyclophosphamide is a chemotherapy medicine (an alkylating agent), given as tablets or into a vein, used for many cancers and some autoimmune diseases.",
    uses: ["Lymphomas and leukaemias", "Multiple myeloma", "Breast and ovarian cancer", "Childhood cancers such as neuroblastoma", "Severe autoimmune conditions such as lupus nephritis and vasculitis"],
    howItWorks: "It damages the DNA of rapidly dividing cells, stopping cancer cells (and over-active immune cells) from multiplying.",
    sideEffects: ["Nausea and vomiting", "Hair loss", "Low blood counts and risk of infection", "Bladder irritation or blood in the urine", "Loss of appetite"],
    precautions: [
      "Drink plenty of fluids and pass urine often to protect the bladder; with high doses a protective medicine (mesna) is given.",
      INFECTION,
      "It can affect fertility; discuss this with your doctor before starting.",
      PREGNANCY,
    ],
    howToUse: "Tablets are swallowed whole, preferably in the morning, with plenty of fluids during the day. The injection is given into a vein in hospital.",
  },
  etoposide: {
    summary: "Etoposide is a chemotherapy medicine given into a vein or as capsules, used mainly for testicular cancer and small cell lung cancer.",
    uses: ["Testicular cancer", "Small cell lung cancer", "Lymphomas and some leukaemias, as decided by the oncologist"],
    howItWorks: "It blocks the enzyme topoisomerase II, causing breaks in the DNA of cancer cells so that they die.",
    sideEffects: ["Low blood counts", "Hair loss", "Nausea and vomiting", "Mouth sores", "Tiredness"],
    precautions: ["The infusion is given slowly, as giving it quickly can lower blood pressure.", BLOOD_TESTS, PREGNANCY],
    howToUse: "The injection is given slowly into a vein in hospital. Capsules are swallowed whole on an empty stomach.",
  },
  cytarabine: {
    summary: "Cytarabine is a chemotherapy medicine given by injection, used mainly for acute leukaemias.",
    uses: ["Acute myeloid leukaemia (AML)", "Acute lymphoblastic leukaemia (ALL)", "Some lymphomas"],
    howItWorks: "It is an antimetabolite that stops leukaemia cells from making DNA, so they cannot divide.",
    sideEffects: ["Low blood counts", "Nausea and vomiting", "Mouth sores", "Fever", "Rash", "Sore or red eyes with high doses"],
    precautions: [
      "With high doses, steroid eye drops are usually given to protect the eyes.",
      "Tell your doctor about unsteadiness, slurred speech or confusion.",
      INFECTION,
      PREGNANCY,
    ],
    howToUse: "Given by injection into a vein or under the skin, or into the spinal fluid, by trained staff in hospital.",
  },
  methotrexate: {
    summary:
      "Methotrexate is used at higher doses as chemotherapy for some cancers and at low doses, once a week, for rheumatoid arthritis and psoriasis.",
    uses: ["Acute lymphoblastic leukaemia and some lymphomas", "Osteosarcoma, breast cancer, head and neck cancer and gestational trophoblastic disease", "Rheumatoid arthritis (low dose, once weekly)", "Severe psoriasis (low dose, once weekly)"],
    howItWorks: "It blocks the enzyme that cells need to use folic acid, which slows the growth of cancer cells and calms an over-active immune system.",
    sideEffects: ["Mouth sores", "Nausea", "Tiredness", "Low blood counts", "Raised liver enzymes", "Hair thinning"],
    precautions: [
      "For arthritis and psoriasis, methotrexate is taken ONCE A WEEK, not every day. Taking it daily by mistake can be fatal.",
      "Your doctor usually prescribes folic acid on other days to reduce side effects.",
      "Avoid alcohol. Regular blood tests check your blood counts, liver and kidneys.",
      PREGNANCY,
    ],
    howToUse: "Take it exactly on the days your doctor prescribes. For arthritis and psoriasis it is taken once a week only. Injections are given by a nurse or after training.",
  },
  leucovorin: {
    summary:
      "Leucovorin (calcium folinate, folinic acid) is a form of folic acid. In cancer care it is given with 5-FU chemotherapy and as a 'rescue' after high-dose methotrexate.",
    uses: ["With 5-fluorouracil (5-FU) for colorectal cancer, to make 5-FU work better", "Rescue after high-dose methotrexate, to protect healthy cells", "Megaloblastic anaemia caused by folic acid deficiency"],
    howItWorks: "It supplies the active form of folate that healthy cells need, and with 5-FU it strengthens the drug's effect on cancer cells.",
    sideEffects: ["Usually well tolerated", "Allergic reactions (rare)", "When given with 5-FU, the side effects of 5-FU such as diarrhoea and mouth sores can be stronger"],
    precautions: [
      "It is not a treatment for anaemia caused by vitamin B12 deficiency.",
      "After high-dose methotrexate, the timing of leucovorin doses is important; follow the hospital's schedule exactly.",
    ],
    howToUse: "Given by injection or as tablets at the exact times set by your oncology team.",
  },
  azacitidine: {
    summary:
      "Azacitidine is a medicine for myelodysplastic syndromes (MDS) and acute myeloid leukaemia (AML). It is available as an injection and as tablets; the two forms are not interchangeable.",
    uses: ["Myelodysplastic syndromes (MDS)", "Acute myeloid leukaemia (AML) in people who cannot have intensive chemotherapy", "Chronic myelomonocytic leukaemia (CMML)", "Tablets: maintenance treatment of AML after first remission"],
    howItWorks: "It is a hypomethylating agent: it switches back on genes that control normal cell growth and kills abnormal cells in the bone marrow.",
    sideEffects: ["Low blood counts", "Nausea and vomiting", "Constipation or diarrhoea", "Redness or pain at the injection site", "Tiredness", "Fever"],
    precautions: ["Do not switch between the injection and the tablets; their doses and schedules are different.", BLOOD_TESTS, INFECTION, PREGNANCY],
    howToUse: "The injection is given under the skin or into a vein by a nurse. Tablets are swallowed whole at the same time each day, with or without food.",
  },
  bortezomib: {
    summary: "Bortezomib is a targeted cancer medicine (a proteasome inhibitor) given as an injection, used for multiple myeloma and mantle cell lymphoma.",
    uses: ["Multiple myeloma, newly diagnosed or relapsed", "Mantle cell lymphoma"],
    howItWorks: "It blocks the proteasome, the cell's system for breaking down proteins; myeloma cells are especially sensitive and die when proteins build up.",
    sideEffects: ["Numbness, tingling or burning in the hands and feet", "Tiredness", "Low platelet count", "Nausea, diarrhoea or constipation", "Shingles (herpes zoster)", "Dizziness from low blood pressure"],
    precautions: [
      "Doctors usually give an antiviral medicine to prevent shingles.",
      "Tell your doctor about numbness or pain in your hands or feet; the dose may need to change.",
      "Stand up slowly if you feel dizzy.",
      PREGNANCY,
    ],
    howToUse: "Given as an injection under the skin or into a vein by a doctor or nurse in a hospital or day-care centre.",
  },
  lenalidomide: {
    summary: "Lenalidomide is an oral medicine (an immunomodulator) used mainly for multiple myeloma and some other blood cancers.",
    uses: ["Multiple myeloma, including maintenance after a stem cell transplant", "Myelodysplastic syndrome with deletion 5q", "Mantle cell lymphoma, follicular lymphoma and marginal zone lymphoma"],
    howItWorks: "It acts on the immune system and on cancer cells directly, slowing cancer growth and helping the immune system attack the cancer.",
    sideEffects: ["Low blood counts", "Tiredness", "Diarrhoea or constipation", "Muscle cramps", "Skin rash"],
    precautions: [
      "It is related to thalidomide and can cause severe birth defects. Strict pregnancy prevention is required for both women and men taking it.",
      "It increases the risk of blood clots; a blood thinner is often prescribed.",
      BLOOD_TESTS,
    ],
    howToUse: "Swallow the capsules whole with water at the same time each day, with or without food. Do not open, break or chew them.",
  },
  pomalidomide: {
    summary: "Pomalidomide is an oral medicine (an immunomodulator) for multiple myeloma that has come back after other treatments.",
    uses: ["Relapsed or refractory multiple myeloma, usually after lenalidomide and bortezomib, given with dexamethasone", "Kaposi sarcoma"],
    howItWorks: "It acts on the immune system and on myeloma cells, slowing their growth and helping the body attack them.",
    sideEffects: ["Low blood counts", "Tiredness", "Infections", "Constipation", "Shortness of breath"],
    precautions: [
      "It can cause severe birth defects. Strict pregnancy prevention is required for women and men taking it.",
      "It increases the risk of blood clots; a blood thinner is often prescribed.",
      INFECTION,
    ],
    howToUse: "Swallow the capsules whole with water at the same time each day. Do not open, break or chew them.",
  },
  "erythropoietin alfa": {
    summary:
      "Erythropoietin (epoetin alfa) is an injection that helps the body make red blood cells. It is used to treat anaemia from chronic kidney disease and from chemotherapy.",
    uses: ["Anaemia in chronic kidney disease, including people on dialysis", "Anaemia caused by chemotherapy in adults with some cancers", "Reducing the need for blood transfusions in selected patients"],
    howItWorks: "It works like the natural hormone erythropoietin made by the kidneys, signalling the bone marrow to produce more red blood cells.",
    sideEffects: ["High blood pressure", "Headache", "Joint or muscle pain", "Flu-like symptoms", "Pain at the injection site"],
    precautions: [
      "Your haemoglobin and blood pressure will be checked regularly; raising haemoglobin too high increases the risk of blood clots, stroke and heart attack.",
      "Your iron levels are usually checked, and iron may be given alongside.",
      "Store in a refrigerator (2–8°C); do not freeze or shake.",
    ],
    howToUse: "Given as an injection under the skin or into a vein, by a nurse or by yourself after training. Keep it in a refrigerator (2–8°C).",
  },
  "darbepoetin alfa": {
    summary: "Darbepoetin alfa is a long-acting injection that helps the body make red blood cells, used for anaemia from chronic kidney disease and chemotherapy.",
    uses: ["Anaemia in chronic kidney disease", "Anaemia caused by chemotherapy in adults with some cancers"],
    howItWorks: "It acts like the natural hormone erythropoietin, stimulating the bone marrow to make red blood cells, and lasts longer in the body so it is given less often.",
    sideEffects: ["High blood pressure", "Swelling", "Headache", "Pain at the injection site"],
    precautions: [
      "Your haemoglobin and blood pressure will be checked regularly; raising haemoglobin too high increases the risk of blood clots, stroke and heart attack.",
      "Your iron levels are usually checked.",
      "Store in a refrigerator (2–8°C); do not freeze or shake.",
    ],
    howToUse: "Given as an injection under the skin or into a vein, by a nurse or by yourself after training. Keep it in a refrigerator (2–8°C).",
  },
  pegfilgrastim: {
    summary:
      "Pegfilgrastim is a long-acting injection that boosts white blood cells. It is given after chemotherapy to lower the risk of serious infection.",
    uses: ["Reducing the risk of infection with fever (febrile neutropenia) in people receiving chemotherapy"],
    howItWorks: "It is a long-acting form of G-CSF, a growth factor that signals the bone marrow to make more neutrophils, the white cells that fight infection.",
    sideEffects: ["Bone pain", "Pain or redness at the injection site", "Headache", "Muscle aches"],
    precautions: [
      "Usually given once per chemotherapy cycle, at least 24 hours after the chemotherapy.",
      "Tell your doctor at once about pain in the upper left side of the abdomen or the left shoulder (a rare sign of spleen problems), or breathing difficulty.",
      "Store in a refrigerator (2–8°C).",
    ],
    howToUse: "Given as a single injection under the skin, at least 24 hours after chemotherapy, by a nurse or by yourself after training. Keep it refrigerated.",
  },
  eltrombopag: {
    summary: "Eltrombopag is a tablet that increases the platelet count. It is used for immune thrombocytopenia (ITP) and severe aplastic anaemia.",
    uses: ["Chronic immune thrombocytopenia (ITP) when other treatments have not worked well enough", "Severe aplastic anaemia", "Low platelets in chronic hepatitis C, to allow treatment"],
    howItWorks: "It activates the thrombopoietin receptor, signalling the bone marrow to make more platelets.",
    sideEffects: ["Nausea", "Diarrhoea", "Headache", "Raised liver enzymes", "Tiredness"],
    precautions: [
      "Take on an empty stomach, and at least 2 hours before or 4 hours after antacids, dairy products, calcium, iron or other mineral supplements.",
      "Your liver function and platelet count are checked regularly.",
      "Do not stop suddenly; platelet counts can fall.",
    ],
    howToUse: "Take it on an empty stomach, at least 2 hours before or 4 hours after dairy products, antacids, calcium or iron.",
  },
  "zoledronic acid": {
    summary:
      "Zoledronic acid is a bisphosphonate given as an infusion into a vein. It strengthens bones and is used for bone problems caused by cancer and for osteoporosis.",
    uses: ["High blood calcium caused by cancer", "Bone metastases from solid tumours and bone disease in multiple myeloma (4 mg)", "Osteoporosis and Paget's disease of bone (5 mg, once a year)"],
    howItWorks: "It slows down the cells that break down bone (osteoclasts), which protects bones and lowers calcium released from bone.",
    sideEffects: ["Flu-like symptoms for a few days after the infusion (fever, aches)", "Bone, joint or muscle pain", "Nausea", "Low calcium", "Effects on kidney function"],
    precautions: [
      "Your kidney function is checked before each dose; drink enough water before the infusion.",
      "Calcium and vitamin D supplements are usually advised.",
      "Have a dental check-up before starting and tell your dentist you take it; a rare side effect is jaw bone damage (osteonecrosis of the jaw).",
    ],
    howToUse: "Given as an infusion into a vein over at least 15 minutes in a hospital or clinic. Drink enough water beforehand.",
  },
  denosumab: {
    summary:
      "Denosumab is an antibody injection that protects bones. The 120 mg strength is used for bone problems from cancer, and the 60 mg strength for osteoporosis.",
    uses: ["Preventing fractures and other bone problems from bone metastases (120 mg)", "Giant cell tumour of bone and high calcium from cancer (120 mg)", "Osteoporosis in women after menopause and in men at high risk of fracture (60 mg, every 6 months)"],
    howItWorks: "It blocks RANKL, a protein that switches on the cells that break down bone, so bone loss slows.",
    sideEffects: ["Low blood calcium", "Tiredness", "Back, joint or muscle pain", "Skin infections", "Rarely, jaw bone damage or unusual thigh bone fractures"],
    precautions: [
      "Take calcium and vitamin D as advised; your calcium level is checked.",
      "Have a dental check-up before starting and keep good oral hygiene.",
      "For osteoporosis, do not stop or delay doses without your doctor; stopping can quickly increase the risk of spine fractures.",
    ],
    howToUse: "Given as an injection under the skin by a doctor or nurse. Keep it in a refrigerator (2–8°C).",
  },
  trastuzumab: {
    summary: "Trastuzumab is a targeted antibody medicine for HER2-positive breast and stomach cancer, given into a vein or under the skin.",
    uses: ["HER2-positive early breast cancer", "HER2-positive metastatic breast cancer", "HER2-positive advanced stomach (gastric) cancer"],
    howItWorks: "It attaches to the HER2 protein on cancer cells, blocking the growth signal and marking the cells for the immune system to destroy.",
    sideEffects: ["Fever and chills during the first infusion", "Diarrhoea", "Tiredness", "Headache", "Effects on heart function"],
    precautions: [
      "It is only used when tests show the cancer is HER2-positive.",
      "Your heart function (echocardiogram) is checked before and during treatment.",
      "Tell your doctor about breathlessness, swollen ankles or a fast heartbeat.",
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein or as an injection under the skin by trained staff in hospital.",
  },
  bevacizumab: {
    summary: "Bevacizumab is a targeted antibody medicine given into a vein that cuts off the blood supply tumours need to grow.",
    uses: ["Metastatic colorectal cancer", "Non-small cell lung cancer (non-squamous)", "Ovarian and cervical cancer", "Kidney cancer and glioblastoma", "Liver cancer, with atezolizumab"],
    howItWorks: "It blocks VEGF, a protein that tumours use to grow new blood vessels.",
    sideEffects: ["High blood pressure", "Protein in the urine", "Nosebleeds and minor bleeding", "Tiredness", "Slow wound healing"],
    precautions: [
      "It is usually stopped for some weeks before and after surgery because it slows wound healing.",
      "Your blood pressure and urine are checked regularly.",
      "Tell your doctor at once about severe stomach pain or any serious bleeding.",
      PREGNANCY,
    ],
    howToUse: "Given as an infusion into a vein by trained staff in a hospital or day-care centre.",
  },
  rituximab: {
    summary: "Rituximab is an antibody medicine given into a vein or under the skin, used for lymphomas, chronic lymphocytic leukaemia and some autoimmune diseases.",
    uses: ["Non-Hodgkin lymphoma", "Chronic lymphocytic leukaemia (CLL)", "Rheumatoid arthritis", "Granulomatosis with polyangiitis and microscopic polyangiitis", "Pemphigus vulgaris"],
    howItWorks: "It attaches to the CD20 protein on B-cells (a type of white blood cell) and helps the immune system destroy them, including cancerous B-cells.",
    sideEffects: ["Infusion reactions such as fever, chills and rash, mostly with the first dose", "Infections", "Low blood counts", "Tiredness"],
    precautions: [
      "You will be tested for hepatitis B before starting, as rituximab can reactivate it.",
      "Medicines are given before the infusion to reduce reactions.",
      INFECTION,
    ],
    howToUse: "Given as an infusion into a vein, or as an injection under the skin, by trained staff in hospital after pre-medication.",
  },
  olaparib: {
    summary: "Olaparib is a targeted tablet (a PARP inhibitor) for ovarian, breast, prostate and pancreatic cancers with BRCA or related gene changes.",
    uses: ["Ovarian cancer, as maintenance after chemotherapy (BRCA-mutated or HRD-positive)", "HER2-negative breast cancer with an inherited BRCA mutation", "Metastatic prostate cancer with BRCA or other repair-gene mutations", "Pancreatic cancer with an inherited BRCA mutation, as maintenance"],
    howItWorks: "It blocks PARP, an enzyme cancer cells use to repair DNA; cancer cells that already have faulty BRCA repair cannot survive the damage.",
    sideEffects: ["Nausea and vomiting", "Tiredness", "Anaemia (low haemoglobin)", "Diarrhoea", "Changes in taste", "Loss of appetite"],
    precautions: [
      "Tablets and capsules have different strengths and are not interchangeable.",
      "Your blood counts are checked monthly; a rare side effect is a bone marrow disorder (MDS/AML).",
      "Avoid grapefruit and tell your doctor about other medicines.",
      PREGNANCY,
    ],
    howToUse: "Swallow the tablets whole with water, with or without food, at about the same times each day.",
  },
  palbociclib: {
    summary: "Palbociclib is a targeted medicine (a CDK4/6 inhibitor) for hormone receptor-positive, HER2-negative advanced breast cancer.",
    uses: ["HR-positive, HER2-negative advanced or metastatic breast cancer, together with an aromatase inhibitor or fulvestrant"],
    howItWorks: "It blocks the CDK4 and CDK6 proteins that push cancer cells to divide, and works together with hormone therapy.",
    sideEffects: ["Low white blood cell counts", "Tiredness", "Infections", "Nausea", "Mouth sores", "Hair thinning"],
    precautions: ["It is usually taken for 21 days followed by 7 days off.", "Your blood counts are checked before each cycle.", "Avoid grapefruit.", PREGNANCY],
    howToUse: "Take it at the same time each day, swallowed whole, following the 3-weeks-on, 1-week-off schedule.",
  },
  everolimus: {
    summary:
      "Everolimus is a targeted tablet (an mTOR inhibitor). Higher strengths are used for some cancers; low strengths are used to prevent organ transplant rejection.",
    uses: ["HR-positive, HER2-negative advanced breast cancer, with exemestane", "Neuroendocrine tumours of the pancreas, gut or lung", "Advanced kidney cancer", "Tumours linked to tuberous sclerosis complex", "Preventing rejection after kidney or heart transplant (low doses)"],
    howItWorks: "It blocks mTOR, a protein that controls cell growth and the blood supply of tumours; at low doses it calms the immune system.",
    sideEffects: ["Mouth ulcers", "Skin rash", "Tiredness", "Diarrhoea", "Infections", "Raised blood sugar and cholesterol"],
    precautions: [
      "Tell your doctor about a new cough or breathlessness (a lung inflammation can occur).",
      "Avoid grapefruit and live vaccines.",
      "Cancer and transplant products use different strengths; do not swap them.",
      PREGNANCY,
    ],
    howToUse: "Take it at the same time each day, consistently either with or without food. Swallow the tablet whole with water.",
  },
  fulvestrant: {
    summary: "Fulvestrant is a hormone therapy injection for hormone receptor-positive advanced breast cancer in women after menopause.",
    uses: ["HR-positive advanced or metastatic breast cancer after menopause, alone or with a CDK4/6 inhibitor such as palbociclib or ribociclib"],
    howItWorks: "It attaches to the oestrogen receptor and causes it to be broken down, so oestrogen can no longer fuel the cancer.",
    sideEffects: ["Pain at the injection site", "Hot flushes", "Joint pain", "Nausea", "Tiredness", "Raised liver enzymes"],
    precautions: ["Given as two injections into the buttock muscles.", "Tell your doctor if you have a bleeding disorder or take blood thinners."],
    howToUse: "Given as two slow injections into the buttock muscles by a doctor or nurse.",
  },
  lenvatinib: {
    summary: "Lenvatinib is a targeted capsule (a multi-kinase inhibitor) for thyroid, liver, kidney and endometrial cancers.",
    uses: ["Differentiated thyroid cancer that no longer responds to radioactive iodine", "Advanced liver cancer (hepatocellular carcinoma)", "Advanced kidney cancer, with everolimus or pembrolizumab", "Advanced endometrial cancer, with pembrolizumab"],
    howItWorks: "It blocks several proteins (including VEGF receptors) that tumours use to grow and to form new blood vessels.",
    sideEffects: ["High blood pressure", "Diarrhoea", "Tiredness", "Loss of appetite and weight", "Joint and muscle pain", "Protein in the urine", "Hand-foot skin reaction"],
    precautions: [
      "Your blood pressure is checked regularly and should be controlled before starting.",
      "Your liver, kidneys and urine are checked during treatment.",
      "It can slow wound healing and increase bleeding risk; tell your doctor before any surgery.",
      PREGNANCY,
    ],
    howToUse: "Take the capsules at the same time each day, with or without food. Swallow them whole with water.",
  },
  cabozantinib: {
    summary: "Cabozantinib is a targeted cancer medicine (a multi-kinase inhibitor) for kidney, liver and thyroid cancers.",
    uses: ["Advanced kidney cancer (renal cell carcinoma)", "Liver cancer after earlier treatment with sorafenib", "Differentiated thyroid cancer after earlier treatment", "Medullary thyroid cancer (capsule form)"],
    howItWorks: "It blocks several proteins, including MET, VEGFR and AXL, that help tumours grow and build blood vessels.",
    sideEffects: ["Diarrhoea", "Tiredness", "Hand-foot skin reaction", "Loss of appetite and weight", "High blood pressure", "Nausea", "Mouth sores"],
    precautions: [
      "Usually taken on an empty stomach. Tablets and capsules are not interchangeable.",
      "It can cause bleeding and slow wound healing; tell your doctor before surgery or dental work.",
      "Your blood pressure and liver function are checked regularly.",
      PREGNANCY,
    ],
    howToUse: "Take it on an empty stomach (no food for 2 hours before and 1 hour after). Swallow it whole with water.",
  },
  erlotinib: {
    summary: "Erlotinib is a targeted tablet (an EGFR inhibitor) for non-small cell lung cancer with an EGFR mutation, and for pancreatic cancer.",
    uses: ["Non-small cell lung cancer with an EGFR exon 19 deletion or L858R mutation", "Advanced pancreatic cancer, with gemcitabine"],
    howItWorks: "It blocks the EGFR protein, which drives the growth of some lung cancers.",
    sideEffects: ["Acne-like rash", "Diarrhoea", "Loss of appetite", "Tiredness", "Dry skin and itching"],
    precautions: [
      "Take on an empty stomach. Smoking reduces how well it works.",
      "Stomach-acid medicines such as omeprazole can reduce its effect; ask your doctor.",
      "Tell your doctor at once about new breathlessness or cough, or eye pain.",
      PREGNANCY,
    ],
    howToUse: "Take it on an empty stomach, at least 1 hour before or 2 hours after food, at the same time each day.",
  },
  gefitinib: {
    summary: "Gefitinib is a targeted tablet (an EGFR inhibitor) for non-small cell lung cancer with an EGFR mutation.",
    uses: ["Locally advanced or metastatic non-small cell lung cancer with an activating EGFR mutation"],
    howItWorks: "It blocks the EGFR protein, which drives the growth of some lung cancers.",
    sideEffects: ["Diarrhoea", "Skin rash or acne", "Dry, itchy skin", "Loss of appetite", "Raised liver enzymes"],
    precautions: [
      "Your liver function is checked regularly.",
      "Stomach-acid medicines can reduce its effect; ask your doctor about timing.",
      "Tell your doctor at once about new breathlessness or cough.",
      PREGNANCY,
    ],
    howToUse: "Take it at about the same time each day, with or without food. The tablet can be dispersed in water if swallowing is difficult.",
  },
  tacrolimus: {
    summary: "Tacrolimus is an immunosuppressant used to prevent the body from rejecting a transplanted kidney, liver or heart.",
    uses: ["Preventing rejection after kidney, liver or heart transplant", "Treating rejection that has not responded to other medicines"],
    howItWorks: "It is a calcineurin inhibitor: it calms the T-cells of the immune system so they do not attack the new organ.",
    sideEffects: ["Tremor (shaking)", "Headache", "High blood pressure", "High blood sugar", "Effects on kidney function", "Diarrhoea or nausea", "Higher risk of infections"],
    precautions: [
      "Do not switch between brands or between immediate- and extended-release forms without your transplant doctor; they are not interchangeable.",
      "Blood levels are checked regularly to keep the dose right.",
      "Avoid grapefruit and live vaccines, and use sun protection.",
      INFECTION,
    ],
    howToUse: "Take it at the same times each day, consistently with or without food, as your transplant team advises. Do not switch brands on your own.",
  },
  "mycophenolate mofetil": {
    summary: "Mycophenolate mofetil is an immunosuppressant used to prevent rejection after an organ transplant.",
    uses: ["Preventing rejection after kidney, heart or liver transplant, with other medicines", "Some autoimmune conditions such as lupus nephritis, as decided by the specialist"],
    howItWorks: "It blocks an enzyme that T- and B-cells need to multiply, reducing the immune attack on the transplanted organ.",
    sideEffects: ["Diarrhoea", "Nausea and vomiting", "Low blood counts", "Higher risk of infections", "Stomach pain"],
    precautions: [
      "It causes miscarriage and serious birth defects. Women must use effective contraception; men should also ask their doctor about contraception.",
      "Mycophenolate mofetil and mycophenolate sodium are not interchangeable milligram for milligram.",
      "Use sun protection, as it increases skin cancer risk.",
      BLOOD_TESTS,
    ],
    howToUse: "Take it at the same times each day, swallowed whole. Do not crush or open it.",
  },
  mycophenolate: {
    summary: "Mycophenolate (mycophenolate sodium or mofetil) is an immunosuppressant used to prevent rejection after a kidney or other organ transplant.",
    uses: ["Preventing rejection after a kidney transplant, with other medicines", "Other transplants and some autoimmune conditions, as decided by the specialist"],
    howItWorks: "It blocks an enzyme that T- and B-cells need to multiply, reducing the immune attack on the transplanted organ.",
    sideEffects: ["Diarrhoea", "Nausea and vomiting", "Low blood counts", "Higher risk of infections", "Stomach pain"],
    precautions: [
      "It causes miscarriage and serious birth defects. Women must use effective contraception; men should also ask their doctor about contraception.",
      "Mycophenolate sodium (delayed-release) and mycophenolate mofetil are not interchangeable milligram for milligram; do not switch without your doctor.",
      "Swallow delayed-release tablets whole.",
      BLOOD_TESTS,
    ],
    howToUse: "Take it at the same times each day, swallowed whole. Do not crush, cut or chew the tablets.",
  },
  enoxaparin: {
    summary: "Enoxaparin is a blood thinner (a low molecular weight heparin) given as an injection under the skin to prevent and treat blood clots.",
    uses: ["Preventing blood clots after surgery or during hospital stays", "Treating deep vein thrombosis (DVT) and pulmonary embolism", "Unstable angina and some heart attacks", "Blood clots in people with cancer"],
    howItWorks: "It strengthens antithrombin, a natural protein that blocks clotting factors (mainly factor Xa), so clots do not form or grow.",
    sideEffects: ["Bruising or a lump at the injection site", "Bleeding", "Low platelet count", "Anaemia"],
    precautions: [
      "Tell your doctor at once about unusual bleeding, black stools or blood in the urine.",
      "Tell any doctor or dentist that you use it before a procedure, especially spinal or epidural anaesthesia.",
      "The dose may need to be lower if you have kidney problems.",
      "Do not rub the injection site.",
    ],
    howToUse: "Given as an injection under the skin of the abdomen, by a nurse or by yourself after training. Do not rub the injection site.",
  },
  octreotide: {
    summary: "Octreotide is a hormone-like injection (a somatostatin analogue) used for acromegaly and for neuroendocrine tumours.",
    uses: ["Acromegaly (too much growth hormone)", "Diarrhoea and flushing caused by carcinoid tumours and VIPomas", "Slowing the growth of some neuroendocrine tumours (long-acting form)"],
    howItWorks: "It copies the natural hormone somatostatin, which switches off the release of growth hormone and other hormones made by neuroendocrine tumours.",
    sideEffects: ["Diarrhoea, stomach pain, nausea or wind", "Gallstones with long-term use", "Changes in blood sugar", "Pain at the injection site", "Slow heart rate"],
    precautions: [
      "Your gallbladder, blood sugar and thyroid may be checked during long-term use.",
      "Short-acting and long-acting (LAR) forms are given very differently; follow your doctor's schedule.",
      "Store as directed on the pack; most forms are kept in a refrigerator.",
    ],
    howToUse: "Given as an injection under the skin or, for the long-acting form, into a muscle by a doctor or nurse.",
  },
  // ---- Batch 2 (salts with 3+ brands) ----
  "follicle stimulating hormone": {
    summary:
      "Follicle stimulating hormone (FSH) is a fertility hormone given as an injection. It is used to help the ovaries produce eggs in women having fertility treatment, and to help sperm production in some men with low hormone levels.",
    uses: [
      "Women who do not ovulate (including polycystic ovary syndrome) and have not responded to clomiphene",
      "Stimulating the ovaries to produce several eggs for assisted reproduction such as IVF or ICSI",
      "Men with hypogonadotropic hypogonadism, to stimulate sperm production (together with hCG)",
    ],
    howItWorks:
      "It acts like the body's own FSH, stimulating the growth and development of egg follicles in the ovaries and sperm production in the testes.",
    sideEffects: [
      "Pain, redness or bruising at the injection site",
      "Headache",
      "Abdominal pain or bloating",
      "Nausea",
      "Ovarian cysts",
      "Ovarian hyperstimulation syndrome (OHSS)",
    ],
    precautions: [
      "Treatment is monitored with ultrasound scans and sometimes blood tests to check how the ovaries are responding.",
      "Tell your doctor at once about severe abdominal pain or swelling, sudden weight gain, nausea or breathlessness, which can be signs of ovarian hyperstimulation syndrome.",
      "Fertility treatment increases the chance of twins or more babies (multiple pregnancy).",
      "Store as directed on the pack; most forms are kept in the refrigerator and must not be frozen.",
    ],
    howToUse:
      "It is given as an injection under the skin, either at the clinic or by yourself at home after training from the fertility team. Your doctor decides the timing based on your scans.",
  },
  "alfa ketoanalogue": {
    summary:
      "Alfa ketoanalogue tablets contain ketoanalogues of essential amino acids. They are used together with a low-protein diet in people with chronic kidney disease.",
    uses: ["Chronic kidney disease, together with a low-protein diet, to help prevent or reduce protein deficiency"],
    howItWorks:
      "The body turns the ketoanalogues into essential amino acids without producing extra nitrogen waste, so protein needs can be met while the kidneys handle less waste.",
    sideEffects: ["High calcium level in the blood (hypercalcaemia)", "Stomach upset or nausea"],
    precautions: [
      "Your doctor will check your blood calcium level regularly.",
      "It should be used only with the low-protein diet and enough calories advised by your doctor or dietitian.",
      "It can reduce the absorption of some medicines, such as tetracycline or ciprofloxacin antibiotics; take them at a different time as advised.",
      "Tell your doctor if you have phenylketonuria, as the tablets contain phenylalanine.",
    ],
    howToUse: "Swallow the tablets whole with meals, spread through the day as advised by your doctor.",
  },
  "chorionic gonadotropin": {
    summary:
      "Human chorionic gonadotropin (hCG) is a hormone given as an injection. It is used in fertility treatment to trigger ovulation or final egg maturation, and in some males with low hormone levels or undescended testes.",
    uses: [
      "Triggering ovulation in women having fertility treatment",
      "Final maturation of eggs before egg collection in assisted reproduction such as IVF",
      "Men with hypogonadotropic hypogonadism",
      "Undescended testes (cryptorchidism) in boys, in some cases",
    ],
    howItWorks:
      "It acts like luteinising hormone (LH): in women it causes the mature egg to be released, and in males it stimulates the testes to produce testosterone.",
    sideEffects: [
      "Pain or swelling at the injection site",
      "Headache",
      "Tiredness",
      "Mood changes or irritability",
      "Abdominal pain or bloating",
      "Breast enlargement in males",
    ],
    precautions: [
      "In women, it can cause ovarian hyperstimulation syndrome; report severe abdominal pain, swelling, sudden weight gain or breathlessness at once.",
      "Fertility treatment increases the chance of a multiple pregnancy.",
      "It is not a weight-loss treatment and should not be used for that purpose.",
      "Store as directed on the pack; once mixed, use it straight away or as instructed.",
    ],
    howToUse:
      "It is given as an injection into a muscle or under the skin, by a nurse or by yourself after training. The exact timing of the trigger injection is set by your fertility team and is important.",
  },
  meropenem: {
    summary:
      "Meropenem is a strong broad-spectrum antibiotic (a carbapenem) given by injection in hospital. It is used for serious bacterial infections.",
    uses: [
      "Complicated infections inside the abdomen",
      "Complicated skin and soft tissue infections",
      "Bacterial meningitis",
      "Severe pneumonia, including hospital-acquired pneumonia",
      "Complicated urinary tract infections",
      "Fever in people with low white cell counts (febrile neutropenia) when a bacterial infection is suspected",
    ],
    howItWorks: "It kills bacteria by stopping them from building their cell walls.",
    sideEffects: [
      "Diarrhoea",
      "Nausea and vomiting",
      "Headache",
      "Skin rash or itching",
      "Pain or swelling at the injection site",
      "Changes in liver blood tests",
    ],
    precautions: [
      "Tell your doctor if you have ever had an allergic reaction to penicillins, cephalosporins or other antibiotics.",
      "It greatly lowers blood levels of valproate (an epilepsy medicine), which can lead to seizures; tell your doctor if you take it.",
      "Tell your doctor if you develop severe or watery diarrhoea during or after treatment.",
      "The dose may need adjusting if you have kidney problems.",
    ],
    howToUse: "It is given into a vein as an injection or drip by a nurse or doctor, usually in hospital.",
  },
  "tenofovir disoproxil": {
    summary:
      "Tenofovir disoproxil is an antiviral tablet used to treat HIV infection (with other HIV medicines) and long-term (chronic) hepatitis B.",
    uses: ["HIV-1 infection, in combination with other antiretroviral medicines", "Chronic hepatitis B infection"],
    howItWorks:
      "It blocks reverse transcriptase, an enzyme that HIV and the hepatitis B virus need to multiply, which lowers the amount of virus in the body.",
    sideEffects: ["Nausea", "Diarrhoea", "Dizziness", "Headache", "Skin rash", "Weakness or tiredness", "Low phosphate level in the blood"],
    precautions: [
      "Your doctor will check your kidney function before and during treatment.",
      "It can reduce bone density; tell your doctor about any bone pain or fractures.",
      "Do not stop taking it without talking to your doctor: in people with hepatitis B, stopping can cause a severe flare of liver disease.",
      "You should be tested for HIV before starting it for hepatitis B, and for hepatitis B before starting it for HIV.",
    ],
    howToUse: "Taken by mouth once a day at about the same time, with or without food, as prescribed.",
  },
  filgrastim: {
    summary:
      "Filgrastim is a growth factor (G-CSF) given by injection that helps the bone marrow make white blood cells called neutrophils. It is mainly used to lower the risk of infection when chemotherapy causes low white cell counts.",
    uses: [
      "Reducing the length of low neutrophil counts (neutropenia) and fever with infection after chemotherapy",
      "Low neutrophil counts after bone marrow transplant",
      "Moving stem cells into the blood so they can be collected for transplant",
      "Severe chronic neutropenia",
    ],
    howItWorks:
      "It acts like a natural protein (G-CSF) that signals the bone marrow to produce more neutrophils and release them into the blood.",
    sideEffects: [
      "Bone pain",
      "Muscle or joint pain",
      "Headache",
      "Tiredness",
      "Nausea",
      "Redness or pain at the injection site",
    ],
    precautions: [
      "Tell your doctor at once about pain in the upper left side of the abdomen or the tip of the shoulder, which can be a sign of an enlarged or ruptured spleen.",
      "Seek help straight away for breathlessness, cough or fever, or signs of an allergic reaction.",
      "Your doctor will check your blood counts regularly during treatment.",
      "Keep it in the refrigerator; do not freeze or shake it.",
    ],
    howToUse:
      "It is given as an injection under the skin or into a vein, usually by a nurse; some patients are trained to inject it under the skin at home.",
  },
  sorafenib: {
    summary:
      "Sorafenib is a targeted cancer medicine (a kinase inhibitor) taken as a tablet. It is used for liver, kidney and certain thyroid cancers.",
    uses: [
      "Hepatocellular carcinoma (the most common type of liver cancer)",
      "Advanced renal cell carcinoma (kidney cancer)",
      "Differentiated thyroid cancer that has spread or come back and no longer responds to radioactive iodine",
    ],
    howItWorks:
      "It blocks several proteins (kinases) that cancer cells use to grow and that tumours use to build new blood vessels.",
    sideEffects: [
      "Hand-foot skin reaction (redness, pain, blisters on palms and soles)",
      "Diarrhoea",
      "Tiredness",
      "Skin rash",
      "Hair thinning or loss",
      "High blood pressure",
      "Loss of appetite and weight loss",
    ],
    precautions: [
      "Your doctor will check your blood pressure regularly, especially in the first weeks.",
      "It can increase the risk of bleeding and of heart problems; report chest pain, black stools or unusual bleeding.",
      "It can slow wound healing; tell your doctor before any surgery or dental procedure.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "Swallow the tablets whole with water, either without food or with a low-fat meal.",
  },
  anastrozole: {
    summary:
      "Anastrozole is a hormone therapy tablet (an aromatase inhibitor) used to treat hormone receptor-positive breast cancer in women who have gone through the menopause.",
    uses: [
      "Early hormone receptor-positive breast cancer after surgery (adjuvant treatment) in postmenopausal women",
      "Advanced or metastatic hormone receptor-positive breast cancer in postmenopausal women",
    ],
    howItWorks:
      "It blocks the aromatase enzyme, lowering the amount of oestrogen in the body, which slows the growth of breast cancers that need oestrogen to grow.",
    sideEffects: ["Hot flushes", "Joint pain or stiffness", "Weakness or tiredness", "Headache", "Nausea", "Skin rash", "Thinning of the bones"],
    precautions: [
      "It is not used in women who have not yet gone through the menopause.",
      "It can thin the bones; your doctor may check your bone density.",
      "It can raise cholesterol levels.",
      "Do not take it with tamoxifen or with medicines that contain oestrogen, such as HRT.",
    ],
    howToUse: "Taken by mouth once a day at about the same time, with or without food.",
  },
  caspofungin: {
    summary:
      "Caspofungin is an antifungal medicine (an echinocandin) given as a drip into a vein in hospital. It is used for serious fungal infections such as Candida and Aspergillus infections.",
    uses: [
      "Candida infections of the blood (candidaemia) and other serious Candida infections",
      "Candida infection of the oesophagus",
      "Invasive aspergillosis when other treatments have not worked or cannot be used",
      "Suspected fungal infection in people with fever and low white cell counts",
    ],
    howItWorks: "It stops fungi from building their cell walls, so the fungal cells break down and die.",
    sideEffects: [
      "Fever and chills",
      "Pain, redness or swelling at the drip site",
      "Headache",
      "Nausea, vomiting or diarrhoea",
      "Skin rash or itching",
      "Changes in liver blood tests",
      "Low potassium level in the blood",
    ],
    precautions: [
      "Your doctor may check your liver function during treatment.",
      "Tell your doctor about all medicines you take; ciclosporin, rifampicin and some epilepsy medicines can interact with it.",
      "Tell the nurse straight away about rash, swelling, itching or difficulty breathing during the drip.",
      "Unopened vials are stored in the refrigerator.",
    ],
    howToUse: "It is given slowly into a vein as a drip by a nurse or doctor in hospital, usually once a day.",
  },
  "ledipasvir+sofosbuvir": {
    summary:
      "Ledipasvir with sofosbuvir is a combination antiviral tablet used to treat long-term (chronic) hepatitis C infection.",
    uses: ["Chronic hepatitis C virus infection (genotypes 1, 4, 5 and 6), in adults and children"],
    howItWorks:
      "The two medicines block different proteins (NS5A and the NS5B polymerase) that the hepatitis C virus needs to copy itself, stopping the virus from multiplying.",
    sideEffects: ["Tiredness", "Headache", "Nausea", "Diarrhoea", "Difficulty sleeping", "Weakness"],
    precautions: [
      "Tell your doctor if you take amiodarone: together they can cause a seriously slow heartbeat.",
      "You will be tested for hepatitis B before treatment, as hepatitis B can flare up during or after treatment.",
      "Medicines that reduce stomach acid can lower its effect; ask your doctor how to time them.",
      "Do not take it with rifampicin, some epilepsy medicines or St John's wort.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, for the full course your doctor prescribes.",
  },
  lapatinib: {
    summary:
      "Lapatinib is a targeted cancer medicine (a tyrosine kinase inhibitor) taken as a tablet. It is used for advanced HER2-positive breast cancer together with other medicines.",
    uses: [
      "Advanced or metastatic HER2-positive breast cancer, with capecitabine, after earlier treatment including trastuzumab",
      "Hormone receptor-positive, HER2-positive metastatic breast cancer in postmenopausal women, with letrozole",
    ],
    howItWorks: "It blocks the HER2 and EGFR proteins on cancer cells, which stops signals that make the cells grow.",
    sideEffects: [
      "Diarrhoea",
      "Nausea and vomiting",
      "Skin rash",
      "Hand-foot syndrome (when used with capecitabine)",
      "Tiredness",
      "Mouth sores",
    ],
    precautions: [
      "It can cause serious liver damage; your doctor will check your liver function regularly.",
      "Your heart function will be checked before and during treatment, and it can affect heart rhythm.",
      "Contact your doctor early about diarrhoea, as it can become severe.",
      "Avoid grapefruit and grapefruit juice; tell your doctor about all other medicines you take.",
    ],
    howToUse:
      "Take it once a day on an empty stomach, at least one hour before or one hour after food, swallowing the tablets whole.",
  },
  asparaginase: {
    summary:
      "L-asparaginase is a chemotherapy enzyme given by injection. It is used as part of combination chemotherapy for acute lymphoblastic leukaemia (ALL).",
    uses: ["Acute lymphoblastic leukaemia (ALL), as part of combination chemotherapy"],
    howItWorks:
      "It breaks down asparagine, an amino acid in the blood that leukaemia cells cannot make themselves, so the leukaemia cells are starved and die.",
    sideEffects: [
      "Allergic reactions such as rash, itching or swelling",
      "Nausea and vomiting",
      "High blood sugar",
      "Changes in liver blood tests",
      "Tiredness",
      "Loss of appetite",
    ],
    precautions: [
      "Serious allergic reactions can occur, so it is given where emergency treatment is available.",
      "Tell your doctor at once about severe stomach or back pain, which can be a sign of pancreatitis.",
      "It can cause blood clots or bleeding; your doctor will check blood clotting, liver function and blood sugar.",
      "Stored in the refrigerator.",
    ],
    howToUse: "It is given as an injection into a vein or muscle by a nurse or doctor in hospital.",
  },
  carboplatin: {
    summary:
      "Carboplatin is a platinum chemotherapy medicine given as a drip into a vein. It is mainly used for ovarian cancer and lung cancer.",
    uses: ["Advanced ovarian cancer", "Small cell lung cancer"],
    howItWorks: "It binds to the DNA of cancer cells and damages it, so the cells cannot divide and grow.",
    sideEffects: [
      "Low blood counts, especially platelets",
      "Nausea and vomiting",
      "Tiredness",
      "Low magnesium and other salts in the blood",
      "Numbness or tingling in the hands and feet",
      "Hair thinning",
    ],
    precautions: [
      "Your doctor will check your blood counts and kidney function before each cycle.",
      "Allergic reactions can happen, especially after several cycles; tell the nurse at once about rash, itching, flushing or breathlessness.",
      "Tell your doctor about any change in your hearing.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as a drip into a vein by a nurse in hospital or a day-care unit.",
  },
  "hepatitis immunoglobulin": {
    summary:
      "Hepatitis B immunoglobulin is an injection of ready-made antibodies against the hepatitis B virus, prepared from donated human plasma. It gives immediate, short-term protection after exposure to hepatitis B.",
    uses: [
      "Protection after exposure to hepatitis B, such as a needle-stick injury or sexual contact",
      "Newborn babies of mothers with hepatitis B, given with the hepatitis B vaccine",
      "Preventing hepatitis B from coming back after a liver transplant (some preparations)",
    ],
    howItWorks: "The antibodies attach to the hepatitis B virus and neutralise it before it can infect liver cells.",
    sideEffects: [
      "Pain, tenderness or swelling at the injection site",
      "Headache",
      "Fever",
      "Muscle aches",
      "Tiredness",
      "Nausea",
    ],
    precautions: [
      "Tell your doctor about any earlier allergic reaction to immunoglobulins, or if you have IgA deficiency.",
      "It can stop some live vaccines (such as measles, mumps, rubella and chickenpox) from working; tell your doctor about recent or planned vaccines.",
      "It does not replace the hepatitis B vaccine, which is usually also given for long-term protection.",
      "Stored in the refrigerator; do not freeze.",
    ],
    howToUse: "It is given as an injection into a muscle by a doctor or nurse, as soon as possible after exposure.",
  },
  hydroxyurea: {
    summary:
      "Hydroxyurea (hydroxycarbamide) is an oral chemotherapy capsule. It is used for chronic myeloid leukaemia and some other cancers, and to reduce painful crises in sickle cell anaemia.",
    uses: [
      "Chronic myeloid leukaemia (CML)",
      "Head and neck cancer, together with radiotherapy",
      "Sickle cell anaemia, to reduce painful crises and the need for blood transfusions",
    ],
    howItWorks:
      "It blocks an enzyme that cells need to make DNA, which slows the production of abnormal blood cells; in sickle cell anaemia it also raises foetal haemoglobin.",
    sideEffects: [
      "Low blood counts",
      "Nausea and loss of appetite",
      "Mouth sores",
      "Darkening of the skin or nails",
      "Hair thinning",
      "Tiredness",
    ],
    precautions: [
      "Your doctor will check your blood counts regularly during treatment.",
      "Protect your skin from the sun and report any new skin changes or leg ulcers.",
      "Do not have live vaccines during treatment without asking your doctor.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse:
      "Swallow the capsules whole with water; do not open them. Carers handling the capsules should wear gloves or wash their hands afterwards.",
  },
  chlorambucil: {
    summary:
      "Chlorambucil is an oral chemotherapy tablet (an alkylating agent) used for some blood cancers, mainly chronic lymphocytic leukaemia and lymphomas.",
    uses: [
      "Chronic lymphocytic leukaemia (CLL)",
      "Hodgkin lymphoma and non-Hodgkin lymphoma",
      "Waldenström's macroglobulinaemia",
    ],
    howItWorks: "It damages the DNA of cancer cells so that they cannot divide and grow.",
    sideEffects: ["Low blood counts", "Nausea and vomiting", "Diarrhoea", "Mouth sores", "Skin rash"],
    precautions: [
      "Your doctor will check your blood counts regularly during treatment.",
      "Tell your doctor if you have ever had seizures, as it can rarely cause fits.",
      "Report any skin rash promptly, as rare severe skin reactions can occur.",
      "It can harm an unborn baby and may affect fertility; ask your doctor about contraception.",
    ],
    howToUse:
      "Swallow the tablets whole on an empty stomach; do not break or crush them. Store the tablets in the refrigerator.",
  },
  vancomycin: {
    summary:
      "Vancomycin is an antibiotic (a glycopeptide). The injection treats serious infections such as MRSA, and the capsules, which stay in the gut, treat bowel infection with Clostridioides difficile.",
    uses: [
      "Serious infections caused by bacteria such as MRSA, including blood, heart valve, bone, lung and skin infections (injection)",
      "Diarrhoea caused by Clostridioides difficile infection (capsules)",
      "Staphylococcal enterocolitis (capsules)",
    ],
    howItWorks: "It kills bacteria by stopping them from building their cell walls.",
    sideEffects: [
      "Flushing, rash or itching, especially if the drip is given too quickly",
      "Pain or swelling at the drip site",
      "Kidney problems (with the injection)",
      "Nausea",
      "Abdominal pain",
      "Low potassium level (with the capsules)",
    ],
    precautions: [
      "With the injection, your doctor will check blood levels of the medicine and your kidney function.",
      "Tell your doctor about ringing in the ears or hearing loss.",
      "Other medicines that affect the kidneys, such as aminoglycoside antibiotics, increase the risk of kidney damage.",
      "The capsules work only in the gut and do not treat infections elsewhere in the body.",
    ],
    howToUse:
      "The injection is given slowly into a vein as a drip by a nurse in hospital. The capsules are swallowed whole for the full course prescribed.",
  },
  labetalol: {
    summary:
      "Labetalol is a blood pressure medicine (an alpha- and beta-blocker) available as tablets and as an injection. It is used for high blood pressure, including high blood pressure in pregnancy.",
    uses: [
      "High blood pressure (hypertension)",
      "High blood pressure in pregnancy",
      "Severe high blood pressure needing rapid control (injection)",
    ],
    howItWorks: "It relaxes blood vessels and slows the heart rate, which lowers blood pressure.",
    sideEffects: [
      "Dizziness, especially on standing up",
      "Tiredness",
      "Nausea",
      "Headache",
      "Tingling of the scalp",
      "Stuffy nose",
    ],
    precautions: [
      "Tell your doctor if you have asthma or other breathing problems.",
      "Do not stop taking it suddenly; your doctor will reduce it gradually if needed.",
      "It can hide warning signs of low blood sugar in people with diabetes.",
      "Rarely it can affect the liver; report yellowing of the skin or eyes, dark urine or unexplained tiredness.",
    ],
    howToUse:
      "Tablets are taken by mouth with food. The injection is given into a vein in hospital, lying down, and you should stay lying down for some time afterwards as advised.",
  },
  nintedanib: {
    summary:
      "Nintedanib is a capsule (a kinase inhibitor) used mainly to slow lung scarring in idiopathic pulmonary fibrosis and other fibrosing lung diseases. In some countries it is also used with docetaxel for a type of lung cancer.",
    uses: [
      "Idiopathic pulmonary fibrosis (IPF)",
      "Other chronic fibrosing interstitial lung diseases that are getting worse",
      "Interstitial lung disease linked to systemic sclerosis",
      "Advanced non-small cell lung cancer (adenocarcinoma), with docetaxel, after earlier chemotherapy (in some countries)",
    ],
    howItWorks:
      "It blocks several growth signals (kinases) involved in scarring of lung tissue and in the growth of tumour blood vessels.",
    sideEffects: [
      "Diarrhoea",
      "Nausea and vomiting",
      "Abdominal pain",
      "Loss of appetite and weight loss",
      "Changes in liver blood tests",
    ],
    precautions: [
      "Your doctor will check your liver function regularly, especially in the first months.",
      "It can increase the risk of bleeding; tell your doctor if you take blood thinners.",
      "Start anti-diarrhoea measures and drink fluids at the first sign of diarrhoea, and tell your doctor.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "Swallow the capsules whole with water, with food; do not chew or crush them.",
  },
  bicarbonate: {
    summary:
      "Sodium bicarbonate is an alkali given as tablets or syrup. It is commonly used to correct excess acid in the blood (metabolic acidosis), for example in chronic kidney disease.",
    uses: [
      "Metabolic acidosis, including in chronic kidney disease",
      "Making the urine less acidic when advised by a doctor",
    ],
    howItWorks: "It neutralises acid in the stomach and, once absorbed, raises the bicarbonate level in the blood.",
    sideEffects: ["Belching", "Bloating and wind", "Stomach cramps", "Swelling of the ankles from fluid retention"],
    precautions: [
      "It contains a lot of sodium; tell your doctor if you have heart failure, high blood pressure or swelling.",
      "Your doctor will check your blood bicarbonate and salt levels if you take it long term.",
      "It can affect how other medicines are absorbed; take other medicines at a different time as advised.",
    ],
    howToUse: "Taken by mouth as prescribed; measure the syrup with the cup or spoon provided.",
  },
  sevelamer: {
    summary:
      "Sevelamer is a phosphate binder taken as a tablet. It is used to control high phosphate levels in the blood in people with chronic kidney disease, especially those on dialysis.",
    uses: ["High phosphate levels in the blood (hyperphosphataemia) in chronic kidney disease"],
    howItWorks:
      "It binds to phosphate from food in the gut so that it passes out in the stool instead of being absorbed into the blood.",
    sideEffects: ["Nausea and vomiting", "Constipation", "Diarrhoea", "Indigestion", "Abdominal pain", "Wind"],
    precautions: [
      "Tell your doctor about severe constipation or stomach pain, as rarely it can block the bowel.",
      "It can reduce the absorption of some medicines, such as ciprofloxacin, levothyroxine and some transplant medicines; take them at a different time as advised.",
      "Your doctor will check your phosphate and calcium levels regularly.",
    ],
    howToUse: "Swallow the tablets whole with meals; do not crush, chew or break them.",
  },
  "efavirenz+emtricitabine+tenofovir disoproxil": {
    summary:
      "Efavirenz, emtricitabine and tenofovir disoproxil is a combination antiretroviral tablet that provides a complete HIV treatment in one tablet.",
    uses: ["HIV-1 infection in adults and older children"],
    howItWorks:
      "The three medicines block reverse transcriptase, an enzyme HIV needs to multiply, which lowers the amount of virus in the blood.",
    sideEffects: [
      "Dizziness",
      "Sleep problems and vivid dreams",
      "Skin rash",
      "Nausea",
      "Diarrhoea",
      "Headache",
      "Tiredness",
    ],
    precautions: [
      "Tell your doctor about low mood, anxiety or unusual thoughts, which can occur with efavirenz.",
      "Your doctor will check your kidney function; it can also reduce bone density.",
      "If you also have hepatitis B, do not stop taking it without talking to your doctor, as the hepatitis can flare.",
      "Tell your doctor if you are pregnant or planning a pregnancy, and about all other medicines, including St John's wort.",
    ],
    howToUse:
      "Taken by mouth once a day on an empty stomach, preferably at bedtime, which can make dizziness and sleep effects easier to manage.",
  },
  bicalutamide: {
    summary:
      "Bicalutamide is an anti-androgen hormone therapy tablet used to treat prostate cancer.",
    uses: [
      "Advanced prostate cancer, together with an LHRH medicine or surgical castration",
      "Locally advanced prostate cancer, on its own (higher-strength tablets, in some countries)",
    ],
    howItWorks:
      "It blocks the action of male hormones (androgens) such as testosterone, which prostate cancer cells need to grow.",
    sideEffects: [
      "Hot flushes",
      "Breast tenderness or enlargement",
      "Weakness",
      "Constipation",
      "Nausea",
      "Abdominal pain",
      "Dizziness",
    ],
    precautions: [
      "Your doctor will check your liver function; report yellowing of the skin or eyes or dark urine.",
      "It can increase the effect of blood thinners such as warfarin.",
      "Hormone treatment for prostate cancer can affect heart rhythm; tell your doctor about heart problems.",
      "It is not for use in women or children.",
    ],
    howToUse: "Taken by mouth once a day at about the same time, with or without food.",
  },
  pazopanib: {
    summary:
      "Pazopanib is a targeted cancer medicine (a kinase inhibitor) taken as a tablet. It is used for advanced kidney cancer and some soft tissue sarcomas.",
    uses: [
      "Advanced renal cell carcinoma (kidney cancer)",
      "Advanced soft tissue sarcoma after earlier chemotherapy",
    ],
    howItWorks:
      "It blocks several proteins (kinases) that tumours use to grow and to build new blood vessels.",
    sideEffects: [
      "Diarrhoea",
      "High blood pressure",
      "Change in hair colour (lightening)",
      "Nausea and vomiting",
      "Tiredness",
      "Loss of appetite",
    ],
    precautions: [
      "It can cause serious liver damage; your doctor will check your liver function regularly.",
      "Your blood pressure will be checked regularly.",
      "It can affect the heart and increase the risk of bleeding; report chest pain or unusual bleeding.",
      "Avoid grapefruit; medicines that reduce stomach acid can lower its effect.",
    ],
    howToUse:
      "Take it on an empty stomach, at least one hour before or two hours after a meal, swallowing the tablets whole.",
  },
  bendamustine: {
    summary:
      "Bendamustine is a chemotherapy medicine (an alkylating agent) given as a drip into a vein. It is used for some blood cancers such as chronic lymphocytic leukaemia and lymphoma.",
    uses: [
      "Chronic lymphocytic leukaemia (CLL)",
      "Slow-growing (indolent) B-cell non-Hodgkin lymphoma, including after rituximab treatment",
      "Multiple myeloma, with prednisone, in some countries",
    ],
    howItWorks: "It damages the DNA of cancer cells so that they cannot divide and grow.",
    sideEffects: [
      "Low blood counts",
      "Nausea and vomiting",
      "Tiredness",
      "Fever",
      "Diarrhoea",
      "Skin rash",
      "Infections",
    ],
    precautions: [
      "Your doctor will check your blood counts regularly during treatment.",
      "Tell your doctor straight away if you get a fever, chills or other signs of infection.",
      "Report any skin rash promptly, as severe skin reactions can occur.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as a drip into a vein by a nurse in hospital or a day-care unit.",
  },
  venetoclax: {
    summary:
      "Venetoclax is a targeted cancer medicine (a BCL-2 inhibitor) taken as a tablet. It is used for chronic lymphocytic leukaemia and, with other medicines, for acute myeloid leukaemia.",
    uses: [
      "Chronic lymphocytic leukaemia (CLL) or small lymphocytic lymphoma, alone or with obinutuzumab or rituximab",
      "Newly diagnosed acute myeloid leukaemia (AML) in people who cannot have intensive chemotherapy, with azacitidine, decitabine or low-dose cytarabine",
    ],
    howItWorks:
      "It blocks BCL-2, a protein that helps leukaemia cells survive, so the cancer cells die.",
    sideEffects: [
      "Low blood counts",
      "Diarrhoea",
      "Nausea",
      "Upper respiratory infections",
      "Tiredness",
    ],
    precautions: [
      "It can cause tumour lysis syndrome at the start of treatment; drink plenty of water and attend the blood tests your doctor arranges.",
      "Avoid grapefruit, Seville oranges and starfruit; many medicines, such as some antifungals and antibiotics, interact with it.",
      "Tell your doctor straight away if you get a fever, chills or other signs of infection.",
      "Do not have live vaccines during treatment without asking your doctor.",
    ],
    howToUse:
      "Take it with a meal and water at about the same time each day, swallowing the tablets whole. The dose is usually increased gradually at the start, so follow your doctor's schedule exactly.",
  },
  acetylcysteine: {
    summary:
      "Acetylcysteine is available as an injection and as tablets. The injection is the antidote for paracetamol overdose, and the tablets are used to loosen thick mucus in chest conditions.",
    uses: [
      "Paracetamol overdose, to prevent liver damage (injection)",
      "Thick, sticky mucus in lung conditions such as chronic bronchitis (tablets)",
    ],
    howItWorks:
      "It restores glutathione, which the liver uses to clear the harmful breakdown product of paracetamol, and it breaks down mucus so it is easier to cough up.",
    sideEffects: [
      "Nausea and vomiting",
      "Stomach upset or diarrhoea",
      "Rash, itching or flushing (mainly with the injection)",
      "Wheezing (mainly with the injection)",
    ],
    precautions: [
      "Tell your doctor if you have asthma, as it can cause wheezing.",
      "During the drip, staff watch for allergy-like reactions and may slow or pause it.",
      "Tell your doctor if you have had a stomach ulcer.",
    ],
    howToUse:
      "The injection is given as a drip into a vein in hospital. The tablets are taken by mouth as prescribed; effervescent tablets are dissolved in water first.",
  },
  pyridostigmine: {
    summary:
      "Pyridostigmine is a tablet used to improve muscle strength in myasthenia gravis.",
    uses: ["Myasthenia gravis"],
    howItWorks:
      "It blocks the enzyme that breaks down acetylcholine, so more of this chemical messenger is available to help nerves activate muscles.",
    sideEffects: [
      "Stomach cramps",
      "Diarrhoea",
      "Nausea",
      "Increased saliva and sweating",
      "Muscle twitching or cramps",
      "Needing to pass urine more often",
    ],
    precautions: [
      "Tell your doctor if your muscle weakness gets worse, as this can mean the dose is too high or too low.",
      "Tell your doctor if you have asthma, a slow heartbeat or other heart problems.",
      "It should not be used if there is a blockage of the bowel or urinary tract.",
    ],
    howToUse: "Taken by mouth at the times your doctor advises, often timed around meals or activities.",
  },
  megestrol: {
    summary:
      "Megestrol is a hormone medicine (a progestogen). Tablets are used for advanced breast and endometrial (womb) cancer, and an oral liquid form is used for severe weight loss in people with AIDS.",
    uses: [
      "Advanced breast cancer",
      "Advanced endometrial (womb lining) cancer",
      "Loss of appetite and weight loss in people with AIDS (oral liquid form)",
    ],
    howItWorks:
      "It acts like the hormone progesterone, which can slow the growth of some hormone-sensitive cancers and increases appetite.",
    sideEffects: [
      "Weight gain",
      "Increased appetite",
      "Swelling from fluid retention",
      "Nausea",
      "High blood sugar",
      "Irregular vaginal bleeding",
    ],
    precautions: [
      "It can increase the risk of blood clots; report leg pain or swelling, chest pain or breathlessness at once.",
      "It can raise blood sugar; people with diabetes need closer monitoring.",
      "Do not stop long-term treatment suddenly without asking your doctor, as it can affect the adrenal glands.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "Taken by mouth as prescribed.",
  },
  "piperacillin+tazobactam": {
    summary:
      "Piperacillin with tazobactam is a combination penicillin antibiotic given by injection in hospital. It is used for moderate to serious bacterial infections.",
    uses: [
      "Pneumonia, including hospital-acquired pneumonia",
      "Complicated infections inside the abdomen",
      "Complicated skin and soft tissue infections",
      "Complicated urinary tract infections",
      "Fever in people with low white cell counts when a bacterial infection is suspected",
    ],
    howItWorks:
      "Piperacillin kills bacteria by stopping them from building their cell walls, and tazobactam stops some bacteria from breaking piperacillin down.",
    sideEffects: [
      "Diarrhoea",
      "Nausea and vomiting",
      "Skin rash or itching",
      "Constipation",
      "Headache",
      "Pain or swelling at the injection site",
    ],
    precautions: [
      "Do not use it if you are allergic to penicillins; tell your doctor about any allergy to cephalosporins or other antibiotics.",
      "Tell your doctor if you develop severe or watery diarrhoea during or after treatment.",
      "Your doctor may check your kidney function and blood salts; the risk of kidney problems is higher when given with vancomycin.",
      "It contains sodium, which matters if you are on a low-salt diet.",
    ],
    howToUse: "It is given into a vein as a drip by a nurse or doctor, usually in hospital.",
  },
  phytomenadione: {
    summary:
      "Phytomenadione is vitamin K1, available as tablets and injection. It is used to treat or prevent bleeding caused by low vitamin K, including to reverse the effect of warfarin-type blood thinners and to protect newborn babies.",
    uses: [
      "Bleeding or high bleeding risk caused by warfarin or other coumarin blood thinners",
      "Prevention and treatment of vitamin K deficiency bleeding in newborn babies",
      "Bleeding problems caused by low vitamin K from other causes",
    ],
    howItWorks: "It helps the liver make the clotting factors the blood needs to clot normally.",
    sideEffects: [
      "Pain or swelling at the injection site",
      "Flushing",
      "Unusual taste",
      "Sweating",
    ],
    precautions: [
      "Injection into a vein can rarely cause a severe allergic reaction, so it is given slowly under medical supervision.",
      "After it is used to reverse warfarin, restarting the blood thinner may take longer; your doctor will monitor your INR.",
      "It does not reverse heparin or newer blood thinners such as apixaban or rivaroxaban.",
      "Protect it from light.",
    ],
    howToUse:
      "The tablets are taken by mouth as prescribed. The injection is given by a doctor or nurse into a vein, muscle or under the skin depending on the need.",
  },
  ganciclovir: {
    summary:
      "Ganciclovir is an antiviral medicine given by injection, with capsules available in some markets. It is used to treat and prevent cytomegalovirus (CMV) infection in people with a weak immune system.",
    uses: [
      "CMV retinitis (eye infection) in people with a weakened immune system, such as with AIDS",
      "Prevention of CMV disease in transplant recipients at risk",
    ],
    howItWorks: "It stops the cytomegalovirus from copying its DNA, which prevents the virus from multiplying.",
    sideEffects: [
      "Low blood counts",
      "Fever",
      "Diarrhoea",
      "Nausea",
      "Headache",
      "Skin rash",
    ],
    precautions: [
      "Your doctor will check your blood counts and kidney function regularly.",
      "It can harm an unborn baby and affect sperm; women and men should use effective contraception during treatment and for some time after it.",
      "Do not open or crush capsules; avoid contact of the powder or solution with skin and eyes.",
      "Tell your doctor about other medicines that lower blood counts or affect the kidneys.",
    ],
    howToUse:
      "The injection is given slowly into a vein as a drip in hospital. Capsules, if prescribed, are swallowed whole with food.",
  },
  digoxin: {
    summary:
      "Digoxin is a heart medicine (a cardiac glycoside) available as tablets, oral liquid and injection. It is used for heart failure and to control a fast, irregular heartbeat such as atrial fibrillation.",
    uses: ["Heart failure", "Atrial fibrillation or atrial flutter, to control the heart rate"],
    howItWorks: "It helps the heart pump more strongly and slows the heart rate.",
    sideEffects: [
      "Nausea and vomiting",
      "Loss of appetite",
      "Diarrhoea",
      "Dizziness",
      "Blurred vision or seeing yellow-green colours",
      "Confusion",
    ],
    precautions: [
      "The safe range is narrow; your doctor may check digoxin blood levels, potassium and kidney function.",
      "Report loss of appetite, nausea, vision changes, confusion or a very slow or irregular pulse, which can be signs of too much digoxin.",
      "Many medicines interact with it, including amiodarone, verapamil, some antibiotics and water tablets; tell your doctor about all medicines you take.",
    ],
    howToUse:
      "Tablets are taken by mouth at the same time each day. Measure the oral liquid carefully with the dropper or syringe provided. The injection is given in hospital.",
  },
  "darunavir+ritonavir": {
    summary:
      "Darunavir with ritonavir is a combination HIV medicine (a boosted protease inhibitor) taken as a tablet, together with other HIV medicines.",
    uses: ["HIV-1 infection, in combination with other antiretroviral medicines"],
    howItWorks:
      "Darunavir blocks HIV protease, an enzyme the virus needs to make new infectious copies, and ritonavir boosts darunavir levels in the blood.",
    sideEffects: [
      "Diarrhoea",
      "Nausea",
      "Headache",
      "Skin rash",
      "Abdominal pain",
      "Vomiting",
      "Raised cholesterol and triglycerides",
    ],
    precautions: [
      "Tell your doctor about any rash, especially with blisters, fever or mouth sores, as severe skin reactions can occur.",
      "Tell your doctor if you are allergic to sulfonamide (sulpha) medicines or have liver problems such as hepatitis B or C.",
      "Many medicines interact with it, including some statins, rifampicin, St John's wort and medicines for erectile dysfunction.",
      "It can make hormonal contraceptives less effective; use an additional method as advised.",
    ],
    howToUse: "Taken by mouth with food, at about the same time each day, swallowing the tablet whole.",
  },
  sunitinib: {
    summary:
      "Sunitinib is a targeted cancer medicine (a kinase inhibitor) taken as a capsule. It is used for kidney cancer, gastrointestinal stromal tumours (GIST) and pancreatic neuroendocrine tumours.",
    uses: [
      "Advanced renal cell carcinoma (kidney cancer)",
      "Kidney cancer at high risk of coming back after surgery (in some countries)",
      "Gastrointestinal stromal tumours (GIST) after imatinib has stopped working or could not be tolerated",
      "Advanced pancreatic neuroendocrine tumours",
    ],
    howItWorks:
      "It blocks several proteins (kinases) that tumours use to grow and to build new blood vessels.",
    sideEffects: [
      "Tiredness",
      "Diarrhoea",
      "Mouth sores",
      "Hand-foot skin reaction",
      "High blood pressure",
      "Taste changes",
      "Yellowing of the skin or change in hair colour",
    ],
    precautions: [
      "It can cause serious liver damage; your doctor will check your liver function regularly.",
      "Your blood pressure, heart function, thyroid function and blood counts will be checked.",
      "It can slow wound healing; tell your doctor and dentist before any surgery or dental work.",
      "Avoid grapefruit; tell your doctor about all other medicines you take.",
    ],
    howToUse: "Swallow the capsules whole with water, with or without food, following the on/off schedule your doctor sets.",
  },
  regorafenib: {
    summary:
      "Regorafenib is a targeted cancer medicine (a kinase inhibitor) taken as a tablet. It is used for bowel cancer, GIST and liver cancer that have progressed after earlier treatment.",
    uses: [
      "Metastatic colorectal (bowel) cancer after earlier treatments",
      "Gastrointestinal stromal tumours (GIST) after imatinib and sunitinib",
      "Hepatocellular carcinoma (liver cancer) after sorafenib",
    ],
    howItWorks:
      "It blocks several proteins (kinases) involved in cancer cell growth and in building tumour blood vessels.",
    sideEffects: [
      "Hand-foot skin reaction",
      "Tiredness",
      "Diarrhoea",
      "Loss of appetite and weight loss",
      "High blood pressure",
      "Hoarse voice",
      "Mouth sores",
    ],
    precautions: [
      "It can cause severe liver damage; your doctor will check your liver function regularly.",
      "Your blood pressure will be checked; report unusual bleeding or chest pain.",
      "It can slow wound healing; tell your doctor before any surgery.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse:
      "Take it with a low-fat meal at about the same time each day, swallowing the tablets whole, following the on/off schedule your doctor sets.",
  },
  "menotrophin": {
    summary: "Menotrophin (human menopausal gonadotrophin, hMG) is a fertility hormone injection containing FSH and LH activity. It is used to stimulate the ovaries in women having fertility treatment and to help sperm production in some men.",
    uses: [
      "Stimulating egg development in women who do not ovulate",
      "Controlled ovarian stimulation for assisted reproduction such as IVF or ICSI",
      "Stimulating sperm production in men with low pituitary hormones (hypogonadotropic hypogonadism), together with hCG",
    ],
    howItWorks: "It acts like the body's own FSH and LH, the pituitary hormones that make eggs grow in the ovaries and support sperm production in the testes.",
    sideEffects: ["Headache", "Stomach pain, bloating or swelling", "Nausea", "Pain, redness or bruising at the injection site", "Ovarian hyperstimulation syndrome (OHSS)", "Multiple pregnancy (twins or more)"],
    precautions: [
      "Your response is checked with ultrasound scans and blood tests during treatment.",
      "Tell your doctor at once about severe stomach pain or swelling, nausea, rapid weight gain or breathlessness, which can be signs of OHSS.",
      "Thyroid, adrenal or pituitary problems should be treated before starting.",
      "Store as directed on the pack; some products need to be kept in a refrigerator.",
    ],
    howToUse: "It is given as an injection under the skin or into a muscle, either at the clinic or self-injected at home after training by a nurse. The powder is mixed with the supplied liquid just before use.",
  },
  "colistimethate": {
    summary: "Colistimethate (colistin) is a polymyxin antibiotic given by injection, or inhaled through a nebuliser. It is kept for serious infections caused by bacteria that resist most other antibiotics.",
    uses: [
      "Serious infections caused by multidrug-resistant Gram-negative bacteria, such as Pseudomonas, Acinetobacter and Klebsiella",
      "Chest infections with Pseudomonas aeruginosa in people with cystic fibrosis (inhaled form)",
    ],
    howItWorks: "It damages the outer membrane of certain bacteria so that their contents leak out and they die.",
    sideEffects: ["Effects on kidney function", "Tingling or numbness, especially around the mouth or in the hands and feet", "Dizziness or unsteadiness", "Pain at the injection site", "Cough, chest tightness or wheezing when inhaled", "Allergic skin rash"],
    precautions: [
      "Your kidney function is checked regularly during treatment.",
      "Tell your doctor about all other medicines, especially other antibiotics that can affect the kidneys and muscle relaxants used during anaesthesia.",
      "Rarely it can weaken the breathing muscles; tell your doctor straight away about any difficulty breathing.",
      "Complete the full course as prescribed.",
    ],
    howToUse: "The injection is given into a vein (or sometimes a muscle) by a nurse or doctor, usually in hospital. The inhaled form is breathed in through a nebuliser after training, often after other airway treatments.",
  },
  "sofosbuvir+velpatasvir": {
    summary: "Sofosbuvir and velpatasvir is a combination antiviral tablet used to treat chronic hepatitis C infection. It works against all the main genotypes of the virus.",
    uses: [
      "Chronic hepatitis C virus infection, all genotypes, in people with or without liver cirrhosis",
      "Chronic hepatitis C with advanced (decompensated) cirrhosis, together with ribavirin",
    ],
    howItWorks: "The two medicines block two different proteins (NS5B and NS5A) that the hepatitis C virus needs to copy itself, which clears the virus from the blood.",
    sideEffects: ["Headache", "Tiredness", "Nausea", "Difficulty sleeping", "Weakness"],
    precautions: [
      "You will be tested for hepatitis B before starting, because hepatitis B can flare up during or after treatment.",
      "Do not take with amiodarone, as a dangerously slow heartbeat has occurred; tell your doctor about all heart medicines.",
      "Antacids and acid-reducing medicines (such as omeprazole or ranitidine-type medicines) lower its absorption; ask your doctor how to time them.",
      "Avoid St John's wort and tell your doctor about medicines such as rifampicin and some epilepsy medicines, which stop it from working.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, for the full course prescribed by your doctor. Do not miss doses or stop early.",
  },
  "sofosbuvir": {
    summary: "Sofosbuvir is an antiviral tablet used to treat chronic hepatitis C infection. It is always used together with other hepatitis C medicines, never on its own.",
    uses: ["Chronic hepatitis C virus infection, in combination with other antivirals (such as daclatasvir or ribavirin)"],
    howItWorks: "It blocks NS5B polymerase, an enzyme the hepatitis C virus needs to copy its genetic material, which stops the virus multiplying.",
    sideEffects: ["Tiredness", "Headache", "Nausea", "Difficulty sleeping", "Anaemia (mainly when used with ribavirin)"],
    precautions: [
      "You will be tested for hepatitis B before starting, because hepatitis B can flare up during or after treatment.",
      "Do not take with amiodarone, as a dangerously slow heartbeat has occurred; tell your doctor about all heart medicines.",
      "Avoid St John's wort and tell your doctor about medicines such as rifampicin and some epilepsy medicines, which stop it from working.",
      "If it is combined with ribavirin, pregnancy must be avoided in both female patients and female partners of male patients.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, together with the other hepatitis C medicines your doctor prescribes, for the full course.",
  },
  "voriconazole": {
    summary: "Voriconazole is an antifungal medicine (a triazole) available as tablets and as an injection. It is used for serious, invasive fungal infections, often in people with weakened immunity.",
    uses: [
      "Invasive aspergillosis",
      "Candida infections of the blood (candidaemia) and other deep tissues",
      "Candida infection of the food pipe (oesophageal candidiasis)",
      "Serious infections caused by Scedosporium and Fusarium fungi",
      "Preventing fungal infections in high-risk stem cell transplant patients",
    ],
    howItWorks: "It blocks an enzyme fungi need to make ergosterol, a key part of their cell wall, so the fungus cannot grow.",
    sideEffects: ["Changes in vision, such as blurring, brightness or altered colours", "Fever", "Skin rash", "Nausea, vomiting or diarrhoea", "Headache", "Changes in liver tests", "Sensitivity of the skin to sunlight"],
    precautions: [
      "Avoid strong sunlight and use sun protection; long-term use can cause severe sun reactions and has been linked to skin cancer.",
      "Your liver function is checked regularly.",
      "It interacts with many medicines; tell your doctor about everything you take.",
      "Avoid driving or operating machinery, especially at night, if your vision is affected. Avoid pregnancy during treatment.",
    ],
    howToUse: "Tablets are taken by mouth on an empty stomach, at least one hour before or one hour after a meal. The injection is given into a vein by a nurse in hospital.",
  },
  "entecavir": {
    summary: "Entecavir is an antiviral tablet used to treat long-term (chronic) hepatitis B infection.",
    uses: ["Chronic hepatitis B virus infection in adults and children with active liver inflammation, including people with cirrhosis"],
    howItWorks: "It blocks the hepatitis B virus polymerase, the enzyme the virus needs to copy itself, which lowers the amount of virus and reduces liver damage.",
    sideEffects: ["Headache", "Tiredness", "Dizziness", "Nausea", "Indigestion"],
    precautions: [
      "Do not stop taking it without your doctor's advice; hepatitis can flare up badly after stopping, and your liver is checked for some months afterwards.",
      "You should have an HIV test before starting, as entecavir alone can make HIV resistant to treatment.",
      "The dose may need to be adjusted if you have kidney problems.",
      "It does not stop you passing hepatitis B to others; take precautions to protect partners.",
    ],
    howToUse: "Taken by mouth once a day on an empty stomach, at least two hours after a meal and two hours before the next meal.",
  },
  "micafungin": {
    summary: "Micafungin is an antifungal injection (an echinocandin) given into a vein. It is used to treat and prevent serious Candida infections.",
    uses: [
      "Candida infections of the blood (candidaemia) and other invasive Candida infections",
      "Candida infection of the food pipe (oesophageal candidiasis)",
      "Preventing Candida infections in people having stem cell transplants",
    ],
    howItWorks: "It blocks the making of glucan, a building block of the fungal cell wall, so the fungus is weakened and dies.",
    sideEffects: ["Nausea, vomiting or diarrhoea", "Headache", "Fever", "Changes in liver tests", "Low potassium or magnesium", "Pain or swelling where the drip goes in", "Skin rash or itching"],
    precautions: [
      "Your liver function and blood counts are checked during treatment.",
      "Tell the nurse at once about flushing, itching, breathlessness or swelling during the infusion.",
      "Tell your doctor if you are pregnant or breastfeeding.",
    ],
    howToUse: "It is given as a slow infusion (drip) into a vein by a nurse in hospital.",
  },
  "acalabrutinib": {
    summary: "Acalabrutinib is a targeted cancer medicine (a BTK inhibitor) taken by mouth. It is used for chronic lymphocytic leukaemia (CLL) and mantle cell lymphoma.",
    uses: [
      "Chronic lymphocytic leukaemia (CLL) and small lymphocytic lymphoma (SLL), alone or with obinutuzumab",
      "Mantle cell lymphoma",
    ],
    howItWorks: "It blocks Bruton's tyrosine kinase (BTK), a protein that cancerous B-cells need to survive and multiply.",
    sideEffects: ["Headache", "Diarrhoea", "Tiredness", "Muscle or joint pain", "Bruising", "Cough and colds", "Low blood counts"],
    precautions: [
      "It increases the risk of bleeding; tell your doctor about blood thinners, and it may need to be paused before surgery or dental work.",
      "Tell your doctor about palpitations or an irregular heartbeat, and about fever or other signs of infection.",
      "With the capsules, avoid stomach-acid medicines such as omeprazole or pantoprazole, and ask your doctor how to time antacids; many other medicines also interact.",
      "Use sun protection, as skin cancers have been reported. Avoid pregnancy during treatment.",
    ],
    howToUse: "Swallow whole with a glass of water, with or without food, at about the same times each day. Do not open, break or chew the capsules.",
  },
  "tamoxifen": {
    summary: "Tamoxifen is a hormone (anti-oestrogen) tablet used mainly to treat and prevent hormone receptor-positive breast cancer.",
    uses: [
      "Hormone receptor-positive early breast cancer, after surgery",
      "Advanced or metastatic breast cancer",
      "Ductal carcinoma in situ (DCIS) after surgery and radiotherapy",
      "Reducing the risk of breast cancer in women at high risk",
      "Some types of female infertility caused by lack of ovulation",
    ],
    howItWorks: "It blocks oestrogen from attaching to breast cancer cells, which slows or stops the growth of cancers that depend on oestrogen.",
    sideEffects: ["Hot flushes", "Vaginal discharge, dryness or irregular bleeding", "Changes in periods", "Nausea", "Fluid retention", "Tiredness", "Leg cramps"],
    precautions: [
      "Tell your doctor about any abnormal vaginal bleeding or pelvic pain, as it slightly raises the risk of womb (endometrial) cancer.",
      "It increases the risk of blood clots and stroke; report leg pain or swelling, chest pain or sudden breathlessness.",
      "Some antidepressants (such as paroxetine and fluoxetine) and blood thinners like warfarin interact; tell your doctor about all medicines.",
      "It can harm an unborn baby. Use non-hormonal contraception during treatment and for some time after it.",
    ],
    howToUse: "Taken by mouth once a day (or as your doctor directs), with or without food, at about the same time each day. Swallow the tablet with water.",
  },
  "pemetrexed": {
    summary: "Pemetrexed is a chemotherapy medicine (an antifolate) given as an infusion into a vein. It is used for non-squamous non-small cell lung cancer and mesothelioma.",
    uses: [
      "Non-squamous non-small cell lung cancer (NSCLC), as first treatment with other medicines, as maintenance, or after earlier chemotherapy",
      "Malignant pleural mesothelioma, together with cisplatin",
    ],
    howItWorks: "It blocks several enzymes that cancer cells need to use folate to make DNA, so the cells cannot divide.",
    sideEffects: ["Tiredness", "Nausea and vomiting", "Loss of appetite", "Mouth sores", "Skin rash", "Low blood counts"],
    precautions: [
      "You must take folic acid and have vitamin B12 injections before and during treatment to reduce side effects; a steroid is usually given to prevent rash.",
      "Your kidney function and blood counts are checked before each cycle.",
      "Ask your doctor before taking painkillers such as ibuprofen around the time of treatment.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as a short infusion (drip) into a vein by a nurse in a hospital or chemotherapy day-care unit.",
  },
  "carfilzomib": {
    summary: "Carfilzomib is a targeted cancer medicine (a proteasome inhibitor) given as an infusion into a vein. It is used for multiple myeloma that has come back or not responded to earlier treatment.",
    uses: ["Relapsed or refractory multiple myeloma, alone or with dexamethasone, lenalidomide or daratumumab"],
    howItWorks: "It blocks the proteasome, the cell's system for clearing unwanted proteins, so faulty proteins build up inside myeloma cells and they die.",
    sideEffects: ["Low blood counts (anaemia, low platelets)", "Tiredness", "Shortness of breath", "Diarrhoea", "Fever", "Cough and chest infections", "High blood pressure"],
    precautions: [
      "It can affect the heart; tell your doctor about any heart problems, and report chest pain, swelling of the legs or breathlessness.",
      "Your blood pressure, kidney function and blood counts are checked regularly; you may be given fluids before treatment.",
      "Report signs of blood clots (leg pain or swelling, chest pain) and any infusion reactions.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as an infusion (drip) into a vein by a nurse in a hospital or chemotherapy day-care unit. A steroid such as dexamethasone is usually given beforehand.",
  },
  "hepatitis vaccine": {
    summary: "This is a hepatitis B vaccine (recombinant, rDNA) given as an injection. It protects against infection with the hepatitis B virus, which can cause long-term liver disease.",
    uses: [
      "Preventing hepatitis B infection in newborns, children and adults",
      "Protecting people at higher risk, such as healthcare workers, people on dialysis and close contacts of infected people",
    ],
    howItWorks: "It contains a harmless surface protein of the hepatitis B virus that trains the immune system to make protective antibodies.",
    sideEffects: ["Pain, redness or swelling at the injection site", "Mild fever", "Tiredness", "Headache", "Feeling generally unwell"],
    precautions: [
      "Do not have it if you had a severe allergic reaction to an earlier dose or to yeast.",
      "Complete the full course of doses advised by your doctor for full protection.",
      "It does not protect against hepatitis A, C or E, and may not prevent infection if you are already infected.",
      "The vaccination may be postponed if you have a high fever.",
    ],
    howToUse: "It is given as an injection into a muscle (upper arm in adults, thigh in infants) by a doctor or nurse, as a course of doses.",
  },
  "purified vi capsular polysaccharide typhoid vaccine": {
    summary: "This is a typhoid vaccine made from the purified Vi sugar coat of the typhoid bacterium, given as an injection. Some products (typhoid conjugate vaccines, TCV) link the Vi sugar to a carrier protein so they can be given to younger children.",
    uses: [
      "Preventing typhoid fever caused by Salmonella Typhi",
      "Protection for travellers and people living in areas where typhoid is common",
    ],
    howItWorks: "It trains the immune system to make antibodies against the Vi coat of the typhoid bacterium, so it can fight the infection if exposed.",
    sideEffects: ["Pain, redness or swelling at the injection site", "Fever", "Headache", "Tiredness", "Muscle aches"],
    precautions: [
      "It does not protect against paratyphoid fever, and protection is not complete; continue safe food and water habits.",
      "Do not have it if you had a severe allergic reaction to an earlier dose.",
      "The vaccination may be postponed if you have a high fever.",
      "Plain polysaccharide vaccines are not suitable for children under two years old; your doctor will choose the right product and advise on boosters.",
    ],
    howToUse: "It is given as a single injection into a muscle by a doctor or nurse; booster doses may be advised later for people who remain at risk.",
  },
  "triptorelin": {
    summary: "Triptorelin is a hormone injection (a GnRH agonist) that lowers sex hormone levels. It is used for advanced prostate cancer and for some hormone-related conditions in women and children.",
    uses: [
      "Advanced or locally advanced prostate cancer",
      "Endometriosis",
      "Uterine fibroids, before surgery",
      "Central precocious puberty (early puberty) in children",
      "Early breast cancer in pre-menopausal women, together with other hormone treatment (to switch off the ovaries)",
    ],
    howItWorks: "After a brief rise, it switches off the pituitary signals that tell the testes or ovaries to make testosterone or oestrogen, so hormone levels fall.",
    sideEffects: ["Hot flushes and sweating", "Reduced sex drive or erectile problems", "Tiredness", "Pain or a lump at the injection site", "Mood changes or headache", "Bone thinning with long-term use"],
    precautions: [
      "In prostate cancer, symptoms can briefly worsen in the first weeks (tumour flare); another medicine may be given to prevent this.",
      "Long-term use can thin the bones and affect blood sugar, cholesterol and heart rhythm; your doctor may check these.",
      "Pregnancy must be ruled out before use in women; use non-hormonal contraception during treatment.",
    ],
    howToUse: "It is given as an injection into a muscle by a doctor or nurse. Long-acting forms are given at fixed intervals; keep to the schedule your doctor sets.",
  },
  "normal immunoglobulin": {
    summary: "Human normal immunoglobulin is a concentrate of antibodies (IgG) made from donated human blood plasma. Most products are given as an infusion into a vein (IVIG); some are given into a muscle.",
    uses: [
      "Replacing antibodies in people with primary immunodeficiency",
      "Secondary immunodeficiency with repeated infections, for example in chronic lymphocytic leukaemia or multiple myeloma",
      "Immune thrombocytopenia (ITP)",
      "Guillain-Barre syndrome and chronic inflammatory demyelinating polyneuropathy (CIDP)",
      "Kawasaki disease",
      "Short-term protection after exposure to some infections such as hepatitis A or measles (intramuscular products)",
    ],
    howItWorks: "It supplies ready-made antibodies from healthy donors that help fight infection and calm certain harmful immune reactions.",
    sideEffects: ["Headache", "Fever and chills", "Tiredness", "Nausea", "Back or muscle pain", "Flushing or rash during the infusion"],
    precautions: [
      "Drink enough fluids; rarely it can affect the kidneys or cause blood clots, especially in older people or those with heart or kidney disease.",
      "Tell your doctor if you have IgA deficiency or had a reaction to immunoglobulin before; serious allergic reactions are possible.",
      "It can stop live vaccines such as measles or MMR from working for some months; tell your doctor before any vaccination.",
      "Store as directed on the pack; most products need to be kept in a refrigerator and must not be frozen.",
    ],
    howToUse: "The intravenous form is given as a slow infusion (drip) into a vein in hospital, with monitoring during the infusion. Intramuscular products are injected into a muscle by a nurse.",
  },
  "liposomal amphotericin": {
    summary: "Liposomal amphotericin B is an antifungal medicine wrapped in tiny fat particles (liposomes), given as an infusion into a vein. It is used for serious fungal infections and for visceral leishmaniasis (kala-azar).",
    uses: [
      "Serious systemic fungal infections, such as aspergillosis, candidiasis, cryptococcosis and mucormycosis",
      "Suspected fungal infection in people with fever and low white cell counts",
      "Cryptococcal meningitis in people with HIV",
      "Visceral leishmaniasis (kala-azar)",
    ],
    howItWorks: "It binds to ergosterol in the fungal cell membrane and makes holes in it, so the fungus leaks and dies; the liposome carrier reduces damage to the kidneys.",
    sideEffects: ["Fever, chills or shivering during the infusion", "Low potassium or magnesium", "Effects on kidney function", "Nausea and vomiting", "Headache", "Skin rash"],
    precautions: [
      "Your kidney function and blood salts (potassium, magnesium) are checked regularly.",
      "It is not interchangeable with ordinary (conventional) amphotericin B; the doses are different.",
      "Tell your doctor about other medicines that affect the kidneys.",
    ],
    howToUse: "It is given as a slow infusion (drip) into a vein by a nurse in hospital. The first infusion may be given slowly to check for reactions.",
  },
  "relugolix": {
    summary: "Relugolix is a hormone tablet (a GnRH antagonist) that quickly lowers testosterone. It is used for advanced prostate cancer.",
    uses: ["Advanced hormone-sensitive prostate cancer"],
    howItWorks: "It blocks the GnRH receptor in the pituitary gland, which stops the signal to the testes to make testosterone, the hormone that drives prostate cancer growth.",
    sideEffects: ["Hot flushes", "Tiredness", "Constipation or diarrhoea", "Joint or muscle pain", "Weight gain", "Reduced sex drive or erectile problems"],
    precautions: [
      "It can affect heart rhythm (QT prolongation); tell your doctor about heart problems and other medicines that affect the heart.",
      "Some medicines, such as rifampicin and certain antibiotics or heart medicines, interact; tell your doctor about everything you take.",
      "Long-term use can thin the bones.",
      "It may harm an unborn baby; men with a female partner who could become pregnant should use effective contraception.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, at about the same time each day. Swallow the tablet whole.",
  },
  "hydrocortisone": {
    summary: "Hydrocortisone is a corticosteroid tablet that replaces the natural hormone cortisol. It is mainly used when the adrenal glands do not make enough cortisol, and also for some inflammatory conditions.",
    uses: [
      "Adrenal insufficiency (such as Addison's disease) and after adrenal or pituitary surgery",
      "Congenital adrenal hyperplasia",
      "Some inflammatory and allergic conditions",
    ],
    howItWorks: "It acts like cortisol, the body's natural stress hormone, which controls blood pressure, blood sugar and energy, and calms inflammation.",
    sideEffects: ["Increased appetite and weight gain", "Mood changes or difficulty sleeping", "Raised blood sugar", "Raised blood pressure or fluid retention", "Indigestion", "Higher risk of infections and bone thinning with long-term higher doses"],
    precautions: [
      "Do not stop taking it suddenly; this can cause a dangerous adrenal crisis.",
      "If you are ill, vomiting or having surgery you may need extra steroid; follow your doctor's sick-day advice and carry a steroid card.",
      "Avoid contact with chickenpox, shingles or measles if you are not immune, and tell your doctor if you are exposed.",
    ],
    howToUse: "Taken by mouth, usually with or after food. The first dose of the day is usually taken in the morning, at the times your doctor sets.",
  },
  "cetrorelix": {
    summary: "Cetrorelix is a hormone injection (a GnRH antagonist) used during IVF and other assisted reproduction treatment.",
    uses: ["Preventing early (premature) ovulation during controlled ovarian stimulation for assisted reproduction"],
    howItWorks: "It blocks the GnRH receptor in the pituitary gland, which prevents the sudden LH surge that would release eggs before they can be collected.",
    sideEffects: ["Redness, itching or swelling at the injection site", "Headache", "Nausea", "Ovarian hyperstimulation syndrome (OHSS) as part of the stimulation treatment"],
    precautions: [
      "Pregnancy must be ruled out before starting.",
      "Tell your doctor if you have had allergic reactions to hormone injections, or have severe kidney or liver disease.",
      "Tell your doctor at once about severe stomach pain or swelling, or breathlessness.",
      "Store as directed on the pack.",
    ],
    howToUse: "It is injected under the skin of the lower tummy, usually self-injected at home after training by a nurse, at the time of day your clinic advises. Change the injection site each day.",
  },
  "emtricitabine+tenofovir disoproxil": {
    summary: "Emtricitabine and tenofovir disoproxil is a combination antiviral tablet. It is used with other medicines to treat HIV, and on its own to help prevent HIV infection (PrEP).",
    uses: [
      "HIV-1 infection, together with other antiretroviral medicines",
      "Pre-exposure prophylaxis (PrEP) to reduce the risk of getting HIV in HIV-negative people at high risk",
    ],
    howItWorks: "Both medicines block reverse transcriptase, an enzyme HIV needs to copy itself, which lowers the amount of virus in the body.",
    sideEffects: ["Nausea", "Diarrhoea", "Headache", "Dizziness", "Tiredness", "Skin rash", "Darkening of the skin on the palms or soles"],
    precautions: [
      "Your kidney function is checked regularly, and bone thinning can occur.",
      "If you also have hepatitis B, do not stop it without your doctor's advice, as hepatitis can flare up.",
      "For PrEP, you must test HIV-negative before starting and be tested regularly; it does not protect against other sexually transmitted infections.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, at about the same time each day. Do not miss doses.",
  },
  "pegylated erythropoietin": {
    summary: "Pegylated erythropoietin is a long-acting form of the hormone erythropoietin, given as an injection. It is used to treat anaemia caused by chronic kidney disease.",
    uses: ["Anaemia due to chronic kidney disease, in people on dialysis and those not yet on dialysis"],
    howItWorks: "It acts like the natural kidney hormone erythropoietin, signalling the bone marrow to make more red blood cells; the attached PEG makes it last longer in the body.",
    sideEffects: ["High blood pressure", "Headache", "Pain or redness at the injection site", "Blood clots, including in the dialysis access", "Flu-like symptoms"],
    precautions: [
      "Your haemoglobin is checked regularly; raising it too high increases the risk of stroke, heart attack and blood clots.",
      "Your blood pressure must be well controlled before and during treatment.",
      "Iron levels are checked and iron is often given as well.",
      "Keep in a refrigerator (2 to 8 degrees C); do not freeze or shake.",
    ],
    howToUse: "It is injected under the skin or into a vein, by a nurse (often at dialysis) or self-injected at home after training.",
  },
  "methylprednisolone": {
    summary: "Methylprednisolone is a strong corticosteroid given here as an injection into a vein or muscle. It is used to quickly reduce severe inflammation and overactive immune reactions.",
    uses: [
      "Severe allergic reactions and severe asthma attacks",
      "Flare-ups (relapses) of multiple sclerosis",
      "Flare-ups of rheumatic and autoimmune diseases such as rheumatoid arthritis and lupus",
      "Preventing or treating organ transplant rejection",
      "Part of treatment for some leukaemias and lymphomas",
    ],
    howItWorks: "It acts like the body's natural cortisol but much more strongly, switching off many of the signals that drive inflammation and immune attack.",
    sideEffects: ["Raised blood sugar", "Mood changes or difficulty sleeping", "Raised blood pressure", "Fluid retention", "Indigestion or stomach irritation", "Flushing", "Higher risk of infections"],
    precautions: [
      "Tell your doctor if you have diabetes, high blood pressure, stomach ulcers, glaucoma or an infection; blood sugar may be checked.",
      "After a long course, steroids must not be stopped suddenly.",
      "Avoid contact with chickenpox or measles if you are not immune; live vaccines should be avoided during treatment.",
    ],
    howToUse: "It is given by a doctor or nurse as an injection or slow infusion into a vein, or as an injection into a muscle, usually in hospital.",
  },
  "irinotecan": {
    summary: "Irinotecan is a chemotherapy medicine (a topoisomerase I inhibitor) given as an infusion into a vein. It is mainly used for advanced bowel (colorectal) cancer.",
    uses: ["Metastatic colorectal cancer, together with 5-fluorouracil and folinic acid, or on its own after earlier treatment"],
    howItWorks: "It blocks topoisomerase I, an enzyme cancer cells need to unwind and copy their DNA, so the cells are damaged and die.",
    sideEffects: ["Diarrhoea, which can start early or several days after treatment", "Nausea and vomiting", "Low blood counts", "Hair loss", "Tiredness", "Loss of appetite", "Sweating, stomach cramps or watery eyes during or soon after the infusion"],
    precautions: [
      "Late diarrhoea can be serious; start the anti-diarrhoea medicine and fluids your doctor gives you at once and call your team if it does not settle.",
      "Tell your doctor straight away about fever with diarrhoea or signs of infection; blood counts are checked before each cycle.",
      "Avoid St John's wort and tell your doctor about all other medicines, as several interact.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as an infusion (drip) into a vein by a nurse in a hospital or chemotherapy day-care unit.",
  },
  "efavirenz+lamivudine+tenofovir disoproxil": {
    summary: "Efavirenz, lamivudine and tenofovir disoproxil is a three-in-one antiviral tablet that provides a complete treatment regimen for HIV infection.",
    uses: ["HIV-1 infection in adults and older children"],
    howItWorks: "The three medicines block reverse transcriptase, the enzyme HIV needs to copy itself, in different ways, which lowers the amount of virus in the body.",
    sideEffects: ["Dizziness", "Difficulty sleeping, drowsiness or vivid dreams", "Skin rash", "Nausea or diarrhoea", "Headache", "Raised cholesterol"],
    precautions: [
      "Tell your doctor about low mood, anxiety or other mental health symptoms; efavirenz can affect these.",
      "If you also have hepatitis B, do not stop it without your doctor's advice, as hepatitis can flare up.",
      "Your kidney function is checked, and bone thinning can occur.",
      "Many medicines interact; tell your doctor about all medicines, and about pregnancy or plans for pregnancy.",
    ],
    howToUse: "Taken by mouth once a day on an empty stomach, preferably at bedtime, which makes dizziness and sleep effects less troublesome.",
  },
  "mitomycin": {
    summary: "Mitomycin is a chemotherapy medicine (an anti-tumour antibiotic). It is given into a vein for some cancers, or put directly into the bladder for bladder cancer.",
    uses: [
      "Advanced stomach and pancreatic cancer, with other medicines",
      "Superficial bladder cancer, given into the bladder to treat it or reduce the chance of it coming back",
    ],
    howItWorks: "It links the two strands of DNA in cancer cells together so they cannot copy their DNA or divide.",
    sideEffects: ["Low blood counts, which can appear some weeks after treatment", "Nausea and vomiting", "Loss of appetite", "Mouth sores", "Tiredness", "Bladder irritation and frequent or painful urination (bladder use)"],
    precautions: [
      "Your blood counts and kidney function are checked during treatment.",
      "Tell the nurse at once about pain or swelling where the drip goes in; it can damage the skin if it leaks.",
      "Report a new cough or breathlessness.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given by a nurse or doctor in hospital, either as an injection into a vein or as a solution passed into the bladder through a catheter and held there for a set time.",
  },
  "human+rabies vaccine": {
    summary: "This is an inactivated rabies vaccine for human use, given by injection. It is used to prevent rabies after a possible exposure, such as an animal bite, and to protect people at high risk before any exposure.",
    uses: [
      "Post-exposure prophylaxis after a bite, scratch or lick from an animal that may have rabies",
      "Pre-exposure prophylaxis for people at high risk, such as vets, animal handlers, laboratory workers and some travellers",
    ],
    howItWorks: "It contains killed rabies virus that trains the immune system to make protective antibodies before the virus can reach the nervous system.",
    sideEffects: ["Pain, redness, swelling or itching at the injection site", "Fever", "Headache", "Tiredness", "Muscle aches", "Dizziness or nausea"],
    precautions: [
      "After a bite, wash the wound straight away with soap and running water and see a doctor the same day; rabies immunoglobulin may also be needed.",
      "After an exposure there is no reason to delay or refuse the vaccine; complete every dose of the course on time.",
      "Tell your doctor if you take steroids, chloroquine or medicines that weaken the immune system, as the response may be reduced.",
      "Keep in a refrigerator (2 to 8 degrees C); do not freeze.",
    ],
    howToUse: "It is given by a doctor or nurse as an injection into the upper arm muscle (thigh in young children, never the buttock), or into the skin in some schedules, on the days your doctor sets.",
  },
  "streptokinase": {
    summary: "Streptokinase is a clot-dissolving medicine (a thrombolytic) given as an infusion into a vein in hospital. It is used to break down dangerous blood clots, especially in a heart attack.",
    uses: [
      "Acute heart attack (myocardial infarction)",
      "Pulmonary embolism",
      "Deep vein thrombosis (DVT)",
      "Blood clots blocking arteries",
      "Clearing blocked dialysis shunts or catheters",
    ],
    howItWorks: "It activates plasminogen in the blood to form plasmin, an enzyme that breaks down the fibrin that holds a blood clot together.",
    sideEffects: ["Bleeding, including from injection sites or gums", "Low blood pressure", "Fever and chills", "Allergic reactions such as rash or itching", "Irregular heartbeat"],
    precautions: [
      "It is not given to people with active bleeding, a recent stroke, recent major surgery or very high blood pressure; tell the doctor about any of these.",
      "Tell the doctor if you have had streptokinase before or a recent streptococcal infection, as it may not work or may cause an allergic reaction.",
      "You are watched closely for bleeding during and after treatment.",
    ],
    howToUse: "It is given as an infusion (drip) into a vein, or sometimes into an artery, by doctors and nurses in hospital, usually in an emergency or intensive care setting.",
  },
  "bosentan": {
    summary: "Bosentan is a tablet (an endothelin receptor antagonist) used to treat pulmonary arterial hypertension, a type of high blood pressure in the lungs.",
    uses: [
      "Pulmonary arterial hypertension (PAH), to improve exercise ability and symptoms",
      "Reducing the number of new finger ulcers in people with systemic sclerosis (scleroderma)",
    ],
    howItWorks: "It blocks endothelin, a natural substance that narrows blood vessels, so the blood vessels in the lungs relax and the heart pumps more easily.",
    sideEffects: ["Headache", "Flushing", "Swelling of the legs and ankles", "Anaemia", "Changes in liver tests", "Blocked nose", "Low blood pressure"],
    precautions: [
      "It can damage the liver; liver blood tests are done before starting and every month during treatment, and haemoglobin is checked.",
      "It can cause serious birth defects. A pregnancy test is needed before starting and monthly; use reliable contraception, as hormonal pills alone may not work well with bosentan.",
      "Do not take with ciclosporin or glibenclamide; tell your doctor about all other medicines.",
    ],
    howToUse: "Taken by mouth in the morning and evening, with or without food. Swallow the tablet with water.",
  },
  "bleomycin": {
    summary: "Bleomycin is a chemotherapy medicine (an anti-tumour antibiotic) given by injection. It is used for lymphomas, testicular cancer and some squamous cell cancers.",
    uses: [
      "Hodgkin lymphoma and non-Hodgkin lymphoma",
      "Testicular cancer",
      "Squamous cell cancers of the head and neck, skin, cervix, vulva and penis",
      "Controlling fluid build-up around the lungs caused by cancer (malignant pleural effusion)",
    ],
    howItWorks: "It breaks the DNA strands in cancer cells so they cannot divide.",
    sideEffects: ["Fever and chills on the day of treatment", "Skin darkening, thickening or rash", "Nail changes", "Mouth sores", "Hair loss", "Loss of appetite and weight loss"],
    precautions: [
      "It can cause serious lung damage; your breathing is checked, and you should report any cough or breathlessness at once.",
      "Before any surgery, tell the anaesthetist that you have had bleomycin, as high-oxygen treatment can harm the lungs.",
      "Your kidney function is checked. People with lymphoma may be given a small test dose first because of possible reactions.",
      "It can harm an unborn baby. Avoid pregnancy during treatment; ask your doctor about contraception.",
    ],
    howToUse: "It is given by a doctor or nurse in hospital as an injection or infusion into a vein, an injection into a muscle or under the skin, or into the chest cavity.",
  },
  "vecuronium": {
    summary: "Vecuronium is a muscle relaxant (a neuromuscular blocker) given as an injection into a vein during general anaesthesia. It is used only by anaesthetists in the operating theatre or intensive care.",
    uses: [
      "Relaxing the muscles to allow a breathing tube to be placed",
      "Keeping muscles relaxed during surgery under general anaesthesia",
      "Helping breathing machine (ventilator) support in intensive care",
    ],
    howItWorks: "It blocks the signal from nerves to muscles, so the muscles, including the breathing muscles, relax temporarily.",
    sideEffects: ["Muscle weakness that can last for a while after surgery", "Breathing that needs support until the effect wears off", "Changes in heart rate or blood pressure (uncommon)", "Allergic reactions (rare)"],
    precautions: [
      "Tell your anaesthetist if you have myasthenia gravis or other nerve and muscle conditions, or liver or kidney disease.",
      "Tell your anaesthetist about any previous reaction to anaesthetic medicines or muscle relaxants.",
      "Some antibiotics and other medicines can strengthen its effect; tell your doctors about all medicines you take.",
    ],
    howToUse: "It is given only by an anaesthetist as an injection or drip into a vein, while breathing is supported with a machine and closely monitored.",
  },
  "ibrutinib": {
    summary: "Ibrutinib is a targeted cancer medicine (a BTK inhibitor) taken by mouth. It is used for chronic lymphocytic leukaemia (CLL), Waldenstrom's macroglobulinaemia and some other B-cell blood cancers.",
    uses: [
      "Chronic lymphocytic leukaemia (CLL) and small lymphocytic lymphoma (SLL)",
      "Waldenstrom's macroglobulinaemia",
      "Mantle cell lymphoma that has come back or not responded to treatment",
      "Chronic graft-versus-host disease after stem cell transplant, when other treatment has failed",
    ],
    howItWorks: "It blocks Bruton's tyrosine kinase (BTK), a protein that cancerous B-cells need to survive and multiply.",
    sideEffects: ["Diarrhoea", "Bruising or bleeding", "Muscle, bone or joint pain", "Skin rash", "Tiredness", "Infections", "Low blood counts"],
    precautions: [
      "It increases the risk of bleeding; tell your doctor about blood thinners, and it may need to be paused before surgery or dental work.",
      "It can cause an irregular heartbeat and high blood pressure; report palpitations, dizziness or breathlessness.",
      "Avoid grapefruit and Seville oranges; many medicines interact, so tell your doctor about everything you take.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "Taken by mouth once a day at about the same time, with a glass of water. Swallow the capsule whole; do not open, break or chew it.",
  },
  "hyaluronic acid": {
    summary: "Hyaluronic acid injection is a gel-like lubricant injected into a joint (viscosupplementation). It is used to relieve knee pain caused by osteoarthritis.",
    uses: ["Pain from osteoarthritis of the knee, when simple painkillers and exercise have not helped enough"],
    howItWorks: "It adds to the natural lubricating fluid in the joint, helping it cushion and move more smoothly.",
    sideEffects: ["Pain at the injection site", "Swelling or fluid build-up in the joint", "Warmth or redness of the joint", "Joint stiffness"],
    precautions: [
      "It should not be injected if there is an infection or skin disease at or near the joint.",
      "Tell your doctor about allergies; some products are made from bird (avian) proteins.",
      "Avoid strenuous activity or long periods standing for a couple of days after the injection.",
    ],
    howToUse: "It is injected directly into the knee joint by a doctor, using a clean (sterile) technique; any excess joint fluid may be drained first.",
  },
  "atazanavir+ritonavir": {
    summary: "Atazanavir and ritonavir is a combination antiviral tablet (a boosted protease inhibitor) used with other medicines to treat HIV infection.",
    uses: ["HIV-1 infection, together with other antiretroviral medicines"],
    howItWorks: "Atazanavir blocks HIV protease, an enzyme the virus needs to make new working copies of itself; ritonavir boosts the level of atazanavir in the blood.",
    sideEffects: ["Yellowing of the skin or eyes (raised bilirubin)", "Nausea", "Diarrhoea", "Skin rash", "Headache", "Raised cholesterol and triglycerides"],
    precautions: [
      "Many medicines interact, including acid-reducing medicines (such as omeprazole), rifampicin, St John's wort and some statins; tell your doctor about everything you take.",
      "It can cause kidney stones or gallstones; drink enough fluids and report pain in the side or belly.",
      "It can affect heart rhythm and blood sugar; tell your doctor about heart conditions or diabetes.",
    ],
    howToUse: "Taken by mouth once a day with food, at about the same time each day. Do not miss doses.",
  },
  "paclitaxel nanoparticle": {
    summary: "Paclitaxel nanoparticle is a form of the chemotherapy medicine paclitaxel (a taxane) carried in tiny particles, given as an infusion into a vein. It is used for some solid cancers such as breast cancer.",
    uses: ["Metastatic breast cancer", "Other solid cancers, as decided by the oncologist"],
    howItWorks: "It stops the internal scaffolding (microtubules) of cancer cells from breaking down, so the cells cannot divide and die.",
    sideEffects: ["Hair loss", "Numbness, tingling or pain in the hands and feet", "Low blood counts", "Muscle and joint pain", "Tiredness", "Nausea or diarrhoea"],
    precautions: [
      "It is not interchangeable with other paclitaxel products; the doses are different.",
      "Your blood counts and liver function are checked before each cycle.",
      "Tell your doctor about numbness or tingling that makes everyday tasks difficult.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as an infusion (drip) into a vein by a nurse in a hospital or chemotherapy day-care unit.",
  },
  "dacarbazine": {
    summary: "Dacarbazine is a chemotherapy medicine (an alkylating agent) given as an infusion into a vein. It is used for melanoma, Hodgkin lymphoma and some soft tissue sarcomas.",
    uses: ["Metastatic malignant melanoma", "Hodgkin lymphoma, together with other medicines", "Advanced soft tissue sarcoma in adults"],
    howItWorks: "It attaches chemical groups to the DNA of cancer cells, damaging it so the cells cannot divide.",
    sideEffects: ["Nausea and vomiting", "Loss of appetite", "Low blood counts", "Flu-like symptoms (fever, aches)", "Hair loss", "Sensitivity to sunlight", "Pain or burning along the vein during the infusion"],
    precautions: [
      "Your blood counts and liver function are checked; rarely it can cause serious liver damage.",
      "Avoid strong sunlight and use sun protection during treatment and for a while after.",
      "Tell the nurse at once about pain or swelling where the drip goes in.",
      "It can harm an unborn baby. Avoid pregnancy during treatment and for some time after it; ask your doctor about contraception.",
    ],
    howToUse: "It is given as an injection or infusion (drip) into a vein by a nurse in a hospital or chemotherapy day-care unit, protected from light.",
  },
  "ferric carboxymaltose": {
    summary: "Ferric carboxymaltose is an iron replacement medicine given as an injection or infusion into a vein. It is used to treat iron deficiency and iron deficiency anaemia when iron tablets do not work, cannot be taken, or iron needs to be replaced quickly.",
    uses: ["Iron deficiency anaemia when oral iron is not effective or not tolerated", "Iron deficiency when iron stores need to be replaced quickly", "Iron deficiency in adults with heart failure"],
    howItWorks: "It delivers iron directly into the blood, where it is taken up and stored by the body and used to make haemoglobin and new red blood cells.",
    sideEffects: ["Headache", "Nausea", "Dizziness", "Flushing or high blood pressure", "Pain, bruising or brown skin staining at the injection site", "Low blood phosphate levels"],
    precautions: [
      "Serious allergic reactions can occur rarely; it is given where emergency treatment is available and you are watched for at least 30 minutes afterwards.",
      "Repeated doses can lower blood phosphate, which may cause tiredness, muscle weakness or bone pain; your doctor may check phosphate levels.",
      "Tell your doctor if you are pregnant; it is not usually given in the first three months of pregnancy.",
    ],
    howToUse: "Given by a doctor or nurse as a slow injection or a drip into a vein, in a clinic or hospital. Tell the nurse at once if the drip site becomes painful or swollen, as leakage can stain the skin.",
  },
  teriparatide: {
    summary: "Teriparatide is a bone-building medicine (a form of parathyroid hormone) given as a daily injection under the skin. It is used for severe osteoporosis in people at high risk of fractures.",
    uses: ["Osteoporosis in women after menopause at high risk of fracture", "Osteoporosis in men at high risk of fracture", "Osteoporosis caused by long-term steroid (glucocorticoid) treatment"],
    howItWorks: "It acts like the body's own parathyroid hormone to switch on bone-forming cells, building new bone and making bones stronger.",
    sideEffects: ["Nausea", "Dizziness or light-headedness, especially on standing", "Leg cramps", "Joint pain", "Headache", "Redness or pain at the injection site"],
    precautions: [
      "Not used in people with Paget's disease of bone, bone cancer or bone metastases, earlier radiation to the bones, or in children whose bones are still growing.",
      "Your doctor may check your calcium level; tell your doctor if you have kidney stones or high calcium.",
      "Treatment is usually limited to a set total duration; your doctor will advise how long to use it.",
      "Store the pen in a refrigerator; do not freeze.",
    ],
    howToUse: "Self-injected under the skin of the thigh or abdomen, once daily, using a pre-filled pen after training by a doctor or nurse. Sit or lie down for the first few injections in case you feel dizzy, and keep the pen in the refrigerator.",
  },
  "tenofovir alafenamide": {
    summary: "Tenofovir alafenamide is an antiviral tablet used to treat long-term (chronic) hepatitis B infection in adults and adolescents.",
    uses: ["Chronic hepatitis B infection in people with compensated liver disease"],
    howItWorks: "It blocks the enzyme the hepatitis B virus needs to copy itself, which lowers the amount of virus in the body and helps reduce liver damage.",
    sideEffects: ["Headache", "Tiredness", "Nausea", "Stomach pain", "Cough", "Back pain"],
    precautions: [
      "Do not stop taking it without your doctor's advice; stopping can cause a severe flare-up of hepatitis.",
      "You should be tested for HIV before starting, as using it alone in people with HIV can lead to drug resistance.",
      "Your kidney and liver function are checked during treatment.",
      "Some medicines, such as rifampicin and certain anti-seizure medicines, can reduce its effect; tell your doctor about all medicines you take.",
    ],
    howToUse: "Taken by mouth once a day with food, at about the same time each day. Do not miss doses.",
  },
  heparin: {
    summary: "Heparin is a fast-acting blood thinner (anticoagulant) given as an injection into a vein or under the skin, usually in hospital, to prevent and treat blood clots.",
    uses: ["Preventing blood clots after surgery or in people confined to bed", "Treating deep vein thrombosis (DVT) and pulmonary embolism", "Preventing clotting during heart surgery, dialysis and blood transfusions", "Unstable angina and heart attacks, with other treatments", "Blood clots linked to atrial fibrillation and some clotting disorders"],
    howItWorks: "It boosts antithrombin, a natural protein that switches off clotting factors, so new clots do not form and existing clots do not grow.",
    sideEffects: ["Bleeding", "Bruising, pain or irritation at the injection site", "Low platelet count", "Allergic reactions such as rash", "Raised liver enzymes on blood tests"],
    precautions: [
      "Your blood clotting and platelet count are checked with regular blood tests.",
      "Tell your doctor at once about unusual bleeding, black stools, blood in the urine or large bruises.",
      "Tell your doctor if you take aspirin, painkillers such as ibuprofen, or other blood thinners, as bleeding risk is higher.",
      "Heparin comes in many strengths; the label is checked carefully before each dose.",
    ],
    howToUse: "Given by a doctor or nurse as an injection or continuous drip into a vein, or as an injection under the skin. It is not injected into muscle.",
  },
  daclatasvir: {
    summary: "Daclatasvir is an antiviral tablet used together with other medicines (usually sofosbuvir) to treat chronic hepatitis C infection.",
    uses: ["Chronic hepatitis C infection in adults, in combination with sofosbuvir, with or without ribavirin"],
    howItWorks: "It blocks a hepatitis C virus protein called NS5A that the virus needs to copy itself and assemble new virus particles.",
    sideEffects: ["Headache", "Tiredness", "Nausea", "Diarrhoea", "Difficulty sleeping", "Anaemia (when used with ribavirin)"],
    precautions: [
      "Taking it with sofosbuvir and the heart medicine amiodarone can cause a dangerously slow heartbeat; tell your doctor if you take or recently took amiodarone.",
      "You will be tested for hepatitis B before starting, as hepatitis B can flare up during or after treatment.",
      "Rifampicin, carbamazepine, phenytoin and St John's wort must not be taken with it; tell your doctor about all other medicines.",
      "If ribavirin is also used, both men and women must avoid pregnancy during and after treatment.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, always together with the other hepatitis C medicines prescribed. Complete the full course without missing doses.",
  },
  rivaroxaban: {
    summary: "Rivaroxaban is an oral blood thinner (a factor Xa inhibitor) taken as a tablet to prevent and treat blood clots and to lower the risk of stroke in atrial fibrillation.",
    uses: ["Preventing stroke and blood clots in atrial fibrillation not caused by a heart valve problem", "Treating deep vein thrombosis (DVT) and pulmonary embolism and preventing them from coming back", "Preventing blood clots after hip or knee replacement surgery", "Reducing heart attack and stroke risk in coronary or peripheral artery disease, with aspirin (low strength)"],
    howItWorks: "It blocks factor Xa, a key clotting protein, so the blood takes longer to clot and harmful clots are less likely to form.",
    sideEffects: ["Bleeding, such as nosebleeds or bleeding gums", "Bruising", "Anaemia", "Dizziness", "Nausea", "Raised liver enzymes on blood tests"],
    precautions: [
      "Do not stop taking it without your doctor's advice, as this raises the risk of clots and stroke.",
      "Tell your doctor at once about unusual bleeding, black stools, blood in the urine or severe headache; tell any doctor or dentist that you take it before a procedure.",
      "Medicines such as ketoconazole, ritonavir, other blood thinners and painkillers like ibuprofen can increase bleeding risk.",
      "Not suitable for people with mechanical heart valves, or during pregnancy or breastfeeding.",
    ],
    howToUse: "Swallowed with water; the higher-strength tablets must be taken with food, while the lowest strengths can be taken with or without food. If you cannot swallow the tablet, it may be crushed and mixed with water or apple puree just before taking.",
  },
  melphalan: {
    summary: "Melphalan is a chemotherapy medicine (an alkylating agent) available as tablets and as an injection. It is used mainly for multiple myeloma, including at high doses before a stem cell transplant.",
    uses: ["Multiple myeloma", "High-dose treatment before a stem cell (bone marrow) transplant in multiple myeloma (injection)", "Advanced ovarian cancer (tablets)"],
    howItWorks: "It damages the DNA of cancer cells so that they cannot divide and grow.",
    sideEffects: ["Low blood counts, raising the risk of infection, bleeding and anaemia", "Nausea and vomiting", "Mouth sores", "Diarrhoea", "Hair loss (mainly with high-dose injection)", "Tiredness"],
    precautions: [
      "Your blood counts are checked regularly; report fever, chills or unusual bleeding straight away.",
      "Long-term use slightly increases the risk of a second blood cancer such as leukaemia.",
      "Avoid live vaccines during treatment, and use reliable contraception; it can harm an unborn baby and affect fertility.",
      "Melphalan tablets are usually stored in a refrigerator; check the pack.",
    ],
    howToUse: "Tablets are swallowed whole, usually on an empty stomach; do not crush or break them, and wash your hands after handling. The injection is given into a vein by trained staff in hospital.",
  },
  posaconazole: {
    summary: "Posaconazole is an antifungal medicine (a triazole) available as gastro-resistant tablets, an oral suspension and an injection. It is used to prevent and treat serious fungal infections, especially in people with weak immunity.",
    uses: ["Preventing invasive Aspergillus and Candida infections in people with weakened immunity, such as during chemotherapy for leukaemia or after a stem cell transplant with graft-versus-host disease", "Treating invasive aspergillosis", "Fungal infections that have not responded to other antifungals", "Oral thrush (oropharyngeal candidiasis), using the suspension"],
    howItWorks: "It blocks the fungus from making ergosterol, an essential part of its cell membrane, so the fungus cannot grow.",
    sideEffects: ["Nausea and vomiting", "Diarrhoea", "Stomach pain", "Headache", "Fever", "Low potassium", "Raised liver enzymes on blood tests"],
    precautions: [
      "It interacts with many medicines, including some statins, tacrolimus, ciclosporin, sirolimus and vincristine; tell your doctor about everything you take.",
      "Your liver function and blood salts are checked; tell your doctor about any heart rhythm problems.",
      "The tablets and the oral suspension are not interchangeable; use only the form prescribed.",
    ],
    howToUse: "Gastro-resistant tablets are swallowed whole with food, not crushed or chewed. The oral suspension is shaken well and taken with a meal or a nutritional drink; the injection is given into a vein in hospital.",
  },
  progesterone: {
    summary: "Progesterone is a natural female hormone available as capsules, vaginal gel or inserts, and injections. It is used to support early pregnancy during fertility treatment and to treat certain menstrual problems.",
    uses: ["Support of the womb lining (luteal phase support) during assisted reproduction such as IVF", "Absent periods (secondary amenorrhoea) and abnormal uterine bleeding caused by hormone imbalance", "Protecting the womb lining in women taking oestrogen hormone replacement therapy after menopause"],
    howItWorks: "It replaces or adds to the body's own progesterone, which prepares and maintains the lining of the womb.",
    sideEffects: ["Drowsiness or dizziness (especially with capsules taken by mouth)", "Breast tenderness", "Headache", "Bloating or stomach cramps", "Mood changes", "Vaginal discharge or irritation (vaginal forms)", "Pain at the injection site"],
    precautions: [
      "Tell your doctor if you have had blood clots, stroke, liver disease, breast cancer or unexplained vaginal bleeding.",
      "Capsules taken by mouth can cause drowsiness; avoid driving if affected.",
      "Some capsules contain peanut oil; tell your doctor if you have a peanut allergy.",
    ],
    howToUse: "Capsules are taken by mouth, usually at bedtime, or inserted into the vagina if your doctor advises. Vaginal gel is inserted with the applicator provided, and the oil-based injection is given deep into a muscle by a nurse or doctor.",
  },
  "gimeracil+oteracil+tegafur": {
    summary: "Gimeracil + oteracil + tegafur (also called S-1) is an oral chemotherapy capsule combining three ingredients. It is used mainly for advanced stomach (gastric) cancer.",
    uses: ["Advanced stomach (gastric) cancer, together with cisplatin", "Metastatic colorectal cancer in people who cannot continue other fluoropyrimidine chemotherapy, such as capecitabine or 5-FU"],
    howItWorks: "Tegafur is turned into 5-fluorouracil (5-FU), which stops cancer cells making DNA; gimeracil slows the breakdown of 5-FU so it stays active longer, and oteracil reduces its effects on the gut lining to lessen diarrhoea.",
    sideEffects: ["Low blood counts", "Nausea and vomiting", "Diarrhoea", "Loss of appetite", "Tiredness", "Mouth sores", "Skin darkening or rash"],
    precautions: [
      "Do not take it with other fluoropyrimidine medicines such as capecitabine or 5-FU, or with brivudine; a gap is needed when switching.",
      "People who lack the DPD enzyme can have severe side effects; tell your doctor about any earlier reaction to 5-FU.",
      "Your blood counts and kidney function are checked regularly; it can also increase the effect of warfarin and phenytoin.",
      "It can harm an unborn baby; use reliable contraception during treatment.",
    ],
    howToUse: "Capsules are swallowed whole with water, at least 1 hour before or after a meal. Follow the on-and-off treatment cycle your doctor gives you.",
  },
  degarelix: {
    summary: "Degarelix is a hormone therapy injection (a GnRH antagonist) given under the skin to treat advanced prostate cancer that depends on hormones to grow.",
    uses: ["Advanced hormone-dependent prostate cancer"],
    howItWorks: "It blocks GnRH receptors in the pituitary gland, quickly lowering testosterone, the hormone that drives prostate cancer growth, without an initial surge.",
    sideEffects: ["Pain, redness or swelling at the injection site", "Hot flushes", "Weight gain", "Tiredness", "Reduced sex drive and erection problems", "Raised liver enzymes on blood tests"],
    precautions: [
      "It can affect heart rhythm (QT prolongation); tell your doctor about heart problems and other medicines that affect heart rhythm.",
      "Long-term treatment can thin the bones; your doctor may advise calcium, vitamin D or bone scans.",
      "Blood sugar may change; people with diabetes should monitor their sugar more closely.",
    ],
    howToUse: "Given by a doctor or nurse as an injection under the skin of the abdomen, with a starting dose followed by regular maintenance injections. Avoid pressure on the injection area, for example from a tight belt.",
  },
  "afatinib dimaleate": {
    summary: "Afatinib is a targeted cancer medicine (a tyrosine kinase inhibitor) taken as a tablet, used for non-small cell lung cancer, especially with EGFR gene mutations.",
    uses: ["Advanced or metastatic non-small cell lung cancer (NSCLC) with certain EGFR mutations", "Advanced squamous non-small cell lung cancer that has grown after platinum-based chemotherapy"],
    howItWorks: "It permanently blocks EGFR and related HER (ErbB) proteins that send growth signals to cancer cells, slowing or stopping tumour growth.",
    sideEffects: ["Diarrhoea", "Acne-like skin rash", "Mouth sores", "Nail-fold infection (paronychia)", "Dry, itchy skin", "Loss of appetite"],
    precautions: [
      "Start an anti-diarrhoea medicine at the first sign of diarrhoea, drink plenty of fluids, and tell your doctor if it continues.",
      "Tell your doctor at once about new or worsening breathlessness or cough, which may signal lung inflammation.",
      "Report eye pain, redness or blurred vision; your liver function is also checked.",
      "It can harm an unborn baby; use reliable contraception.",
    ],
    howToUse: "Taken by mouth on an empty stomach, at least 1 hour before or 3 hours after food. Swallow the tablet whole with water; if you cannot swallow it, it can be dispersed in still water as your pharmacist advises.",
  },
  midodrine: {
    summary: "Midodrine is a tablet that raises blood pressure, used to treat symptoms of low blood pressure on standing (orthostatic hypotension).",
    uses: ["Symptomatic orthostatic hypotension (dizziness or fainting on standing due to low blood pressure)"],
    howItWorks: "It is changed in the body into an active substance that tightens blood vessels, raising blood pressure when standing.",
    sideEffects: ["High blood pressure when lying down", "Tingling, itching or prickling of the scalp", "Goosebumps and chills", "Needing to pass urine urgently or difficulty passing urine", "Headache"],
    precautions: [
      "It can cause high blood pressure when lying flat; avoid lying flat after taking it and do not take it close to bedtime.",
      "Your blood pressure, lying and standing, is checked regularly.",
      "Tell your doctor if you have heart disease, kidney problems, an overactive thyroid or trouble passing urine.",
      "Other medicines that raise blood pressure or slow the heart, such as decongestants or digoxin, may interact.",
    ],
    howToUse: "Taken by mouth during the daytime, when you are upright and active. The last dose of the day should be taken well before bedtime, as your doctor advises.",
  },
  urofollitropin: {
    summary: "Urofollitropin is a fertility hormone injection containing purified follicle-stimulating hormone (FSH). It is used to stimulate the ovaries to develop eggs.",
    uses: ["Inducing ovulation in women who do not ovulate, such as those with polycystic ovary syndrome (PCOS) not responding to clomiphene", "Stimulating the development of multiple eggs during assisted reproduction such as IVF"],
    howItWorks: "It acts like the body's own FSH, stimulating the follicles in the ovaries to grow and mature eggs.",
    sideEffects: ["Pain, redness or bruising at the injection site", "Headache", "Bloating or stomach pain", "Nausea", "Pelvic discomfort", "Ovarian hyperstimulation syndrome (OHSS)"],
    precautions: [
      "Report severe stomach pain or swelling, rapid weight gain, nausea or breathlessness at once, as these may be signs of OHSS.",
      "Your response is closely monitored with ultrasound scans and hormone blood tests.",
      "There is a higher chance of twins or other multiple pregnancies.",
      "Store as directed on the pack.",
    ],
    howToUse: "Given as an injection under the skin or into a muscle, by a nurse or self-injected after training. The powder is mixed with the solvent provided just before use.",
  },
  valganciclovir: {
    summary: "Valganciclovir is an antiviral tablet used to treat and prevent cytomegalovirus (CMV) infections, mainly in people with weak immunity such as organ transplant recipients and people with HIV.",
    uses: ["Cytomegalovirus (CMV) retinitis in people with AIDS", "Preventing CMV disease after solid organ transplant (such as kidney, heart or kidney-pancreas) in people at risk"],
    howItWorks: "It is converted in the body to ganciclovir, which stops the CMV virus from copying its DNA.",
    sideEffects: ["Low white cell count, anaemia and low platelets", "Diarrhoea", "Nausea and vomiting", "Fever", "Headache", "Tremor or difficulty sleeping"],
    precautions: [
      "Your blood counts and kidney function are checked regularly.",
      "It can cause birth defects and affect fertility; women must use contraception during and after treatment, and men must use condoms during and for some months after treatment.",
      "Do not break or crush the tablets; avoid direct contact with broken tablets and wash any skin contact with soap and water.",
    ],
    howToUse: "Taken by mouth with food. Swallow the tablets whole.",
  },
  adalimumab: {
    summary: "Adalimumab is a biological medicine (an anti-TNF antibody) given as an injection under the skin. It is used to control inflammation in several long-term autoimmune conditions.",
    uses: ["Rheumatoid arthritis and juvenile idiopathic arthritis", "Psoriatic arthritis and ankylosing spondylitis", "Crohn's disease and ulcerative colitis", "Moderate to severe plaque psoriasis", "Hidradenitis suppurativa", "Non-infectious uveitis"],
    howItWorks: "It blocks TNF-alpha, a protein that drives inflammation, which reduces pain, swelling and tissue damage.",
    sideEffects: ["Redness, pain or swelling at the injection site", "Colds and sinus infections", "Headache", "Rash", "Nausea"],
    precautions: [
      "You will be tested for tuberculosis and hepatitis B before starting; report fever, cough or other signs of infection promptly.",
      "Avoid live vaccines during treatment.",
      "Tell your doctor if you have heart failure, a nervous system disorder or a history of cancer.",
      "Store in a refrigerator; do not freeze.",
    ],
    howToUse: "Injected under the skin of the thigh or abdomen with a pre-filled syringe or pen, usually self-injected after training. Take it out of the refrigerator about 15 to 30 minutes before injecting so it reaches room temperature.",
  },
  ertapenem: {
    summary: "Ertapenem is a broad-spectrum antibiotic (a carbapenem) given by injection, used for moderate to severe bacterial infections.",
    uses: ["Complicated abdominal infections", "Complicated skin and soft tissue infections, including diabetic foot infections without bone infection", "Community-acquired pneumonia", "Complicated urinary tract infections, including kidney infection", "Acute pelvic infections in women", "Preventing infection after bowel (colorectal) surgery"],
    howItWorks: "It stops bacteria from building their cell walls, which kills the bacteria.",
    sideEffects: ["Diarrhoea", "Nausea and vomiting", "Headache", "Pain or swelling at the injection site", "Rash", "Raised liver enzymes on blood tests"],
    precautions: [
      "Tell your doctor if you have ever had an allergic reaction to penicillins, cephalosporins or other carbapenems.",
      "It can lower levels of the epilepsy medicine valproate, which can lead to seizures; they are not normally used together.",
      "Seizures are more likely in people with kidney problems or brain disorders.",
      "Tell your doctor about severe or bloody diarrhoea, even after treatment ends.",
    ],
    howToUse: "Given by a doctor or nurse as an infusion into a vein, or sometimes as an injection into a muscle. Complete the full course prescribed.",
  },
  etanercept: {
    summary: "Etanercept is a biological medicine (a TNF blocker) given as an injection under the skin. It is used to control inflammation in arthritis and psoriasis.",
    uses: ["Rheumatoid arthritis", "Juvenile idiopathic arthritis", "Psoriatic arthritis", "Ankylosing spondylitis and related axial spondyloarthritis", "Plaque psoriasis in adults and children"],
    howItWorks: "It acts as a decoy receptor that mops up TNF, a protein that drives inflammation, reducing joint and skin inflammation.",
    sideEffects: ["Redness, itching or swelling at the injection site", "Colds and sinus infections", "Headache", "Itching or rash", "Fever"],
    precautions: [
      "You will be tested for tuberculosis and hepatitis B before starting; report fever or signs of infection promptly.",
      "Avoid live vaccines during treatment.",
      "Tell your doctor if you have diabetes, heart failure, a nervous system disorder or a history of cancer.",
      "Store in a refrigerator; do not freeze.",
    ],
    howToUse: "Injected under the skin of the thigh, abdomen or upper arm, usually self-injected after training. Allow it to reach room temperature before injecting, and change the injection site each time.",
  },
  letrozole: {
    summary: "Letrozole is a hormone therapy tablet (an aromatase inhibitor) used to treat hormone receptor-positive breast cancer in women who have gone through menopause.",
    uses: ["Early breast cancer after surgery (adjuvant treatment)", "Extended treatment after about 5 years of tamoxifen", "Advanced or metastatic breast cancer", "Breast cancer before surgery to shrink the tumour (in some countries)"],
    howItWorks: "It blocks aromatase, the enzyme that makes oestrogen after menopause, starving hormone-sensitive breast cancer cells of the oestrogen they need to grow.",
    sideEffects: ["Hot flushes", "Joint and muscle pain", "Tiredness", "Sweating", "Raised cholesterol", "Dizziness", "Bone thinning with long-term use"],
    precautions: [
      "Your bone density may be checked; calcium and vitamin D may be advised.",
      "Your cholesterol may be monitored.",
      "It can cause dizziness or tiredness; take care when driving.",
      "It must not be used during pregnancy or breastfeeding.",
    ],
    howToUse: "Taken by mouth once a day, with or without food, at about the same time each day.",
  },
  tigecycline: {
    summary: "Tigecycline is an antibiotic (a glycylcycline, related to tetracyclines) given into a vein in hospital, used for serious infections when other antibiotics are not suitable.",
    uses: ["Complicated skin and soft tissue infections (not diabetic foot infections)", "Complicated abdominal infections", "Community-acquired bacterial pneumonia"],
    howItWorks: "It stops bacteria from making the proteins they need to grow and multiply.",
    sideEffects: ["Nausea", "Vomiting", "Diarrhoea", "Stomach pain", "Headache", "Raised liver enzymes on blood tests", "Pain or swelling at the infusion site"],
    precautions: [
      "Because of a higher risk of death seen in studies, it is reserved for when other antibiotics are not suitable.",
      "Tell your doctor about severe stomach pain (possible pancreatitis) or severe diarrhoea.",
      "It can cause permanent tooth discolouration in unborn babies and children under 8, and is avoided in pregnancy.",
      "It may increase the effect of warfarin; your clotting may be checked.",
    ],
    howToUse: "Given by a doctor or nurse as a slow infusion into a vein in hospital.",
  },
  albumin: {
    summary: "Human albumin is a protein solution made from donated human blood plasma and given as an infusion into a vein. It is used to restore blood volume and treat low albumin levels.",
    uses: ["Restoring blood volume after blood or fluid loss (hypovolaemia, shock)", "Low blood albumin (hypoalbuminaemia)", "Severe burns", "Large-volume fluid drainage from the abdomen (paracentesis) in liver cirrhosis", "Heart-lung bypass surgery"],
    howItWorks: "Albumin holds fluid inside the blood vessels, which helps keep up blood volume and blood pressure and draws excess fluid back from the tissues.",
    sideEffects: ["Flushing", "Fever or chills", "Nausea", "Rash or hives", "Rarely, allergic reactions"],
    precautions: [
      "Too much fluid can overload the heart and lungs; tell the nurse about breathlessness, cough or headache during the infusion.",
      "Your blood pressure, pulse and fluid balance are monitored, especially if you have heart or kidney problems.",
      "It is made from human plasma that is screened and treated, so the risk of passing on infections is extremely low.",
    ],
    howToUse: "Given by a doctor or nurse as a drip into a vein in hospital. The solution is not used if it is cloudy or contains particles.",
  },
  ciclosporin: {
    summary: "Ciclosporin is an immunosuppressant medicine available as capsules, an oral solution and an injection. It is used to prevent organ transplant rejection and to treat some severe autoimmune conditions.",
    uses: ["Preventing rejection after kidney, liver, heart and other organ transplants", "Preventing rejection and graft-versus-host disease after bone marrow transplant", "Severe rheumatoid arthritis", "Severe psoriasis and severe atopic dermatitis (eczema)", "Nephrotic syndrome"],
    howItWorks: "It blocks calcineurin, a protein that switches on T-cells of the immune system, which calms the immune response.",
    sideEffects: ["High blood pressure", "Effects on kidney function", "Tremor (shaking)", "Increased hair growth", "Swollen, overgrown gums", "Headache", "Nausea"],
    precautions: [
      "Your blood levels of ciclosporin, kidney function and blood pressure are checked regularly.",
      "Avoid grapefruit and grapefruit juice; many medicines interact with it, so tell your doctor about all medicines and herbal products.",
      "It raises the risk of infections and skin cancer; protect your skin from the sun and avoid live vaccines.",
      "Different brands and forms are not interchangeable without your doctor's supervision.",
    ],
    howToUse: "Capsules are swallowed whole at the same times each day, taken consistently with respect to meals. The injection is given into a vein in hospital.",
  },
  epirubicin: {
    summary: "Epirubicin is a chemotherapy medicine (an anthracycline) given into a vein, used mainly for breast cancer and some other cancers.",
    uses: ["Early breast cancer after surgery (adjuvant treatment), as part of combination chemotherapy", "Advanced breast cancer", "Stomach (gastric) cancer", "Superficial bladder cancer, instilled directly into the bladder"],
    howItWorks: "It slips into the DNA of cancer cells and blocks an enzyme (topoisomerase II), so the cells cannot copy their DNA and divide.",
    sideEffects: ["Nausea and vomiting", "Hair loss", "Low blood counts", "Mouth sores", "Red-coloured urine for a day or two after each dose", "Tiredness", "Missed or stopped periods"],
    precautions: [
      "It can affect the heart; your heart function is checked before and during treatment, and there is a lifetime limit on the total amount.",
      "Tell the nurse at once if you feel pain or burning at the drip site, as leakage can damage the skin.",
      "Your blood counts are checked before each cycle; report fever or signs of infection.",
      "It can harm an unborn baby; use reliable contraception.",
    ],
    howToUse: "Given by trained staff as an injection or infusion into a vein in hospital or a day-care unit. For bladder cancer it is placed into the bladder through a catheter.",
  },
  "lopinavir+ritonavir": {
    summary: "Lopinavir + ritonavir is a combination HIV medicine (protease inhibitors) taken as a tablet, used with other antiretroviral medicines to treat HIV-1 infection.",
    uses: ["HIV-1 infection in adults and children, in combination with other antiretroviral medicines"],
    howItWorks: "Lopinavir blocks HIV protease, an enzyme the virus needs to make new infectious copies of itself; a small amount of ritonavir slows the breakdown of lopinavir so it stays at effective levels.",
    sideEffects: ["Diarrhoea", "Nausea and vomiting", "Stomach pain", "Raised cholesterol and triglycerides", "Headache", "Tiredness", "Rash"],
    precautions: [
      "It interacts with many medicines, some dangerously (for example rifampicin, simvastatin, some heart and sedative medicines, and St John's wort); always check with your doctor or pharmacist.",
      "It can make hormonal contraceptives less effective; use an additional barrier method.",
      "Your blood fats, sugar and liver function are checked; tell your doctor about severe stomach pain, which may be pancreatitis.",
      "Tell your doctor about heart rhythm problems or fainting.",
    ],
    howToUse: "Tablets are swallowed whole, not chewed, broken or crushed, with or without food. Take every dose regularly and do not stop without your doctor's advice.",
  },
  polymyxin: {
    summary: "Polymyxin B is an older antibiotic given by injection in hospital, used for serious infections caused by Gram-negative bacteria, often when other antibiotics do not work.",
    uses: ["Serious bloodstream, urinary tract and lung infections caused by susceptible Gram-negative bacteria such as Pseudomonas", "Infections caused by multidrug-resistant bacteria when other antibiotics are not suitable", "Meningitis caused by susceptible bacteria (given into the spinal fluid)"],
    howItWorks: "It binds to and breaks open the outer membrane of Gram-negative bacteria, which kills them.",
    sideEffects: ["Effects on kidney function", "Tingling or numbness around the mouth, face or limbs", "Dizziness", "Pain at the injection site", "Fever or rash", "Darkening of the skin"],
    precautions: [
      "Your kidney function is checked frequently during treatment.",
      "Other medicines that can harm the kidneys or nerves, such as aminoglycosides or vancomycin, are avoided where possible.",
      "It can rarely cause muscle weakness affecting breathing, especially with anaesthetics or muscle relaxants; you are closely monitored.",
    ],
    howToUse: "Given by a doctor or nurse in hospital, usually as an infusion into a vein. In some situations it is given into a muscle or into the spinal fluid.",
  },
  dexamethasone: {
    summary: "Dexamethasone is a strong corticosteroid (steroid) medicine available as tablets and injections. It reduces inflammation and is widely used in cancer care as well as for allergic and inflammatory conditions.",
    uses: ["Multiple myeloma, lymphomas and some leukaemias, as part of treatment", "Preventing nausea and vomiting from chemotherapy", "Reducing brain swelling caused by tumours", "Severe allergic reactions and asthma", "Inflammatory conditions such as arthritis, skin and eye inflammation", "Certain hormone (adrenal) disorders"],
    howItWorks: "It acts like the body's natural steroid hormone cortisol, strongly reducing inflammation and calming the immune system.",
    sideEffects: ["Increased appetite and weight gain", "Raised blood sugar", "Difficulty sleeping", "Mood changes or restlessness", "Indigestion or stomach irritation", "Fluid retention and swelling", "Higher risk of infections"],
    precautions: [
      "Do not stop suddenly after more than a short course; your doctor will reduce it gradually.",
      "People with diabetes should check their blood sugar more often.",
      "It increases the risk of infections; report fever and avoid contact with chickenpox or measles.",
      "Long-term use can thin the bones, raise blood pressure and cause cataracts; your doctor will monitor you.",
    ],
    howToUse: "Tablets are taken by mouth with food, usually in the morning to reduce sleep problems. The injection is given into a vein or muscle by a doctor or nurse.",
  },
  tofacitinib: {
    summary: "Tofacitinib is an oral medicine (a JAK inhibitor) taken as a tablet to control inflammation in arthritis and ulcerative colitis.",
    uses: ["Rheumatoid arthritis", "Psoriatic arthritis", "Ankylosing spondylitis", "Ulcerative colitis", "Polyarticular juvenile idiopathic arthritis"],
    howItWorks: "It blocks Janus kinase (JAK) enzymes inside immune cells, which interrupts the signals that drive inflammation.",
    sideEffects: ["Colds and upper respiratory infections", "Headache", "Diarrhoea", "Shingles (herpes zoster)", "Raised cholesterol", "High blood pressure"],
    precautions: [
      "You will be tested for tuberculosis and hepatitis before starting; report fever or signs of infection promptly.",
      "It can raise the risk of heart attack, stroke, blood clots and some cancers, especially in people over 50, smokers or those with heart risk factors; seek help at once for chest pain or a swollen, painful leg.",
      "Your blood counts, liver function and cholesterol are checked regularly; avoid live vaccines.",
      "It must not be used during pregnancy; use reliable contraception.",
    ],
    howToUse: "Taken by mouth with or without food. Extended-release tablets must be swallowed whole, not crushed or chewed.",
  },
  aztreonam: {
    summary: "Aztreonam is an antibiotic (a monobactam) given by injection, used for serious infections caused by Gram-negative bacteria.",
    uses: ["Urinary tract infections", "Lower respiratory tract infections, including pneumonia", "Bloodstream infections (septicaemia)", "Skin, abdominal and gynaecological infections caused by susceptible Gram-negative bacteria"],
    howItWorks: "It stops bacteria from building their cell walls, which kills them.",
    sideEffects: ["Pain or swelling at the injection site", "Rash", "Diarrhoea", "Nausea and vomiting", "Raised liver enzymes on blood tests"],
    precautions: [
      "Tell your doctor about any antibiotic allergy, especially to ceftazidime; it can often be used in people with penicillin allergy, but only under medical advice.",
      "The dose may need to be lower if you have kidney problems.",
      "Tell your doctor about severe or bloody diarrhoea, even after treatment ends.",
    ],
    howToUse: "Given by a doctor or nurse as an injection or infusion into a vein, or as an injection into a muscle. Complete the full course prescribed.",
  },
  "daclatasvir+sofosbuvir": {
    summary: "Daclatasvir + sofosbuvir is a combination antiviral tablet used to treat chronic hepatitis C infection.",
    uses: ["Chronic hepatitis C infection in adults, with or without ribavirin"],
    howItWorks: "Daclatasvir blocks the NS5A protein and sofosbuvir blocks the NS5B polymerase enzyme; together they stop the hepatitis C virus from copying itself.",
    sideEffects: ["Headache", "Tiredness", "Nausea", "Difficulty sleeping", "Diarrhoea"],
    precautions: [
      "Taking it with the heart medicine amiodarone can cause a dangerously slow heartbeat; tell your doctor if you take or recently took amiodarone.",
      "You will be tested for hepatitis B before starting, as it can flare up during or after treatment.",
      "Rifampicin, carbamazepine, phenytoin and St John's wort must not be taken with it; tell your doctor about all other medicines.",
      "If ribavirin is also used, both men and women must avoid pregnancy during and after treatment.",
    ],
    howToUse: "Taken by mouth once a day, with or without food. Complete the full course without missing doses.",
  },
  decitabine: {
    summary: "Decitabine is a chemotherapy medicine (a hypomethylating agent) given into a vein, used for myelodysplastic syndromes (MDS) and acute myeloid leukaemia (AML).",
    uses: ["Myelodysplastic syndromes (MDS)", "Acute myeloid leukaemia (AML) in adults who cannot have standard intensive chemotherapy"],
    howItWorks: "It blocks DNA methyltransferase, an enzyme that switches genes off, which helps abnormal blood cells mature normally or die.",
    sideEffects: ["Low blood counts (anaemia, low white cells and platelets)", "Fever", "Nausea", "Tiredness", "Cough", "Constipation or diarrhoea", "Raised blood sugar"],
    precautions: [
      "Your blood counts are checked before each cycle; report fever, chills or unusual bleeding straight away.",
      "Your liver and kidney function are also checked.",
      "It can harm an unborn baby; both women and men should use reliable contraception during and after treatment.",
    ],
    howToUse: "Given by trained staff as an infusion into a vein in hospital or a day-care unit, in repeated cycles set by your doctor.",
  },
  deferasirox: {
    summary: "Deferasirox is an oral iron chelator, available as dispersible tablets and film-coated tablets. It removes excess iron from the body, mainly in people who need regular blood transfusions.",
    uses: ["Chronic iron overload from frequent blood transfusions, such as in thalassaemia, in adults and children", "Iron overload in thalassaemia not dependent on transfusions"],
    howItWorks: "It binds to excess iron in the body and carries it out, mainly in the stool, lowering iron build-up in organs such as the liver and heart.",
    sideEffects: ["Diarrhoea", "Nausea and vomiting", "Stomach pain", "Skin rash", "Changes in kidney function on blood tests", "Raised liver enzymes"],
    precautions: [
      "Your kidney function, liver function and blood counts are checked regularly.",
      "It can cause stomach ulcers or bleeding, especially with painkillers such as ibuprofen, steroids, bisphosphonates or blood thinners; report black stools or vomiting blood.",
      "Have hearing and eye checks before starting and once a year.",
      "Do not take antacids containing aluminium with it.",
    ],
    howToUse: "Dispersible tablets are stirred into water, orange juice or apple juice and drunk on an empty stomach, at least 30 minutes before food; do not chew or swallow them whole. Film-coated tablets are swallowed whole with water, either on an empty stomach or with a light meal.",
  },
  "ibandronic acid": {
    summary: "Ibandronic acid is a bisphosphonate that strengthens bones, available as tablets and as an injection. It is used for osteoporosis and for bone problems caused by cancer.",
    uses: ["Osteoporosis in women after menopause (monthly tablet or injection every 3 months)", "Preventing fractures and other bone problems from breast cancer that has spread to the bone (higher-strength tablet or infusion)", "High blood calcium caused by cancer (infusion)"],
    howItWorks: "It slows down the cells that break down bone (osteoclasts), which protects bones and lowers calcium released from bone.",
    sideEffects: ["Heartburn, indigestion or stomach pain", "Diarrhoea", "Flu-like symptoms after the first dose or infusion", "Muscle, joint or bone pain", "Headache", "Low calcium"],
    precautions: [
      "Have a dental check-up before starting and tell your dentist you take it; a rare side effect is jaw bone damage (osteonecrosis of the jaw).",
      "Low calcium must be corrected before starting; calcium and vitamin D supplements are usually advised.",
      "Your kidney function is checked, especially before infusions.",
      "Tell your doctor about new thigh, hip or groin pain, which can rarely signal an unusual thigh bone fracture.",
    ],
    howToUse: "Take the tablet first thing in the morning on an empty stomach with a full glass of plain water (not mineral water), sitting or standing upright; swallow it whole and stay upright without eating, drinking or taking other medicines for the time your doctor advises (usually 30 to 60 minutes). The injection is given into a vein by a doctor or nurse.",
  },
  amphotericin: {
    summary: "Amphotericin B is a powerful antifungal medicine given as an infusion into a vein in hospital. It comes in conventional, liposomal and lipid-based forms and is used for serious, life-threatening fungal infections and for kala-azar.",
    uses: ["Serious fungal infections such as invasive aspergillosis, candidiasis and mucormycosis", "Cryptococcal meningitis, including in people with HIV", "Suspected fungal infection in people with fever and low white cell counts (liposomal form)", "Visceral leishmaniasis (kala-azar)"],
    howItWorks: "It binds to ergosterol in the fungal cell membrane and makes holes in it, so the fungal cell leaks and dies.",
    sideEffects: ["Fever, chills and shivering during the infusion", "Effects on kidney function", "Low potassium and magnesium", "Nausea and vomiting", "Headache", "Pain or swelling of the vein at the drip site", "Anaemia"],
    precautions: [
      "Your kidney function and blood salts (potassium, magnesium) are checked often during treatment.",
      "Conventional, liposomal and lipid forms are given very differently and are not interchangeable; the exact product is checked before each dose.",
      "Medicines may be given before the infusion to reduce fever and chills.",
    ],
    howToUse: "Given by a doctor or nurse as a slow infusion into a vein in hospital.",
  },
  rucaparib: {
    summary: "Rucaparib is a targeted cancer medicine (a PARP inhibitor) taken as a tablet, used for ovarian cancer and for some prostate cancers with BRCA gene mutations.",
    uses: ["Maintenance treatment of ovarian, fallopian tube or primary peritoneal cancer that has responded to platinum-based chemotherapy", "Metastatic castration-resistant prostate cancer with a BRCA mutation, after other treatments"],
    howItWorks: "It blocks PARP enzymes that cancer cells use to repair damaged DNA, so cells with faulty DNA repair (such as BRCA-mutated cells) die.",
    sideEffects: ["Nausea and vomiting", "Tiredness", "Anaemia and other low blood counts", "Changes in taste", "Loss of appetite", "Constipation or diarrhoea", "Raised liver enzymes on blood tests"],
    precautions: [
      "Your blood counts are checked before starting and regularly during treatment; rarely, a bone marrow cancer (MDS or AML) can develop.",
      "It can make the skin more sensitive to sunlight; use sun protection.",
      "It can harm an unborn baby; use reliable contraception during and after treatment.",
    ],
    howToUse: "Taken by mouth, with or without food, at about the same times each day. Swallow the tablets whole.",
  },
};

export function getSaltInfo(key: string): SaltMonograph | null {
  return SALT_INFO[key] ?? null;
}
