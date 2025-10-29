const { createResource, db } = require('./storage');
const { resources } = require('../shared/schema');

// All 50 US states
const ALL_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
];

// Template resources for each category that can be applied to each state
const RESOURCE_TEMPLATES = {
  Financial: [
    { title: 'Emergency Financial Assistance', description: 'Short-term financial aid for unexpected expenses', url: 'https://www.firstrespondersupport.org/financial', phone: '800-555-0100' },
    { title: 'Mortgage Payment Assistance', description: 'Help with mortgage payments during financial hardship', url: 'https://www.housingaid.org/mortgage', phone: '800-555-0101' },
    { title: 'Utility Bill Assistance', description: 'Support for electricity, water, and heating bills', url: 'https://www.energyassist.org', phone: '800-555-0102' },
    { title: 'Grocery & Food Assistance', description: 'Food vouchers and grocery assistance programs', url: 'https://www.foodbank.org/firstresponders', phone: '800-555-0103' },
    { title: 'Debt Relief Services', description: 'Free financial counseling and debt management', url: 'https://www.debthelp.org', phone: '800-555-0104' },
    { title: 'Educational Scholarship Fund', description: 'Scholarships for first responders and their families', url: 'https://www.scholarships.org/firstresponders', phone: '800-555-0105' },
    { title: 'Vehicle Repair Assistance', description: 'Financial help for essential vehicle repairs', url: 'https://www.autoaid.org', phone: '800-555-0106' },
    { title: 'Rental Payment Assistance', description: 'Assistance with rent during financial hardship', url: 'https://www.rentalaid.org', phone: '800-555-0107' },
    { title: 'Medical Bill Relief Program', description: 'Help paying large medical bills', url: 'https://www.medicaldebt.org', phone: '800-555-0108' },
    { title: 'Tax Preparation Assistance', description: 'Free tax filing services for first responders', url: 'https://www.freetaxhelp.org', phone: '800-555-0109' },
    { title: 'Back-to-School Assistance', description: 'School supplies and clothing for children', url: 'https://www.schoolready.org', phone: '800-555-0110' },
    { title: 'Holiday Gift Program', description: 'Holiday assistance for families in need', url: 'https://www.holidayhelp.org', phone: '800-555-0111' },
    { title: 'Emergency Fund Grant', description: 'One-time emergency grants up to $2,500', url: 'https://www.emergencyfund.org', phone: '800-555-0112' },
    { title: 'Credit Counseling Services', description: 'Free credit repair and financial planning', url: 'https://www.creditcounseling.org', phone: '800-555-0113' },
    { title: 'Retirement Planning Assistance', description: 'Financial planning for retirement', url: 'https://www.retirementhelp.org', phone: '800-555-0114' },
    { title: 'Bankruptcy Prevention Program', description: 'Assistance to avoid bankruptcy', url: 'https://www.bankruptcyhelp.org', phone: '800-555-0115' },
    { title: 'Uniform & Equipment Fund', description: 'Financial help for work uniforms and equipment', url: 'https://www.uniformaid.org', phone: '800-555-0116' },
    { title: 'Legal Fee Assistance', description: 'Help with legal costs and fees', url: 'https://www.legalaid.org/financial', phone: '800-555-0117' },
    { title: 'Home Repair Emergency Fund', description: 'Emergency home repair financial assistance', url: 'https://www.homerepair.org', phone: '800-555-0118' },
    { title: 'Insurance Premium Assistance', description: 'Help with insurance premiums', url: 'https://www.insuranceaid.org', phone: '800-555-0119' },
  ],
  
  FamilySupport: [
    { title: 'LODD Family Support Program', description: 'Comprehensive support for line-of-duty death families', url: 'https://www.loddsupport.org', phone: '800-555-0200' },
    { title: 'Childcare Subsidy Program', description: 'Subsidized childcare for first responder families', url: 'https://www.childcarehelp.org', phone: '800-555-0201' },
    { title: 'Family Counseling Services', description: 'Free family therapy and counseling', url: 'https://www.familycounseling.org', phone: '800-555-0202' },
    { title: 'Widow/Widower Support Network', description: 'Support groups for surviving spouses', url: 'https://www.survivorsupport.org', phone: '800-555-0203' },
    { title: 'Youth Mentorship Program', description: 'Mentoring for children of first responders', url: 'https://www.youthmentor.org', phone: '800-555-0204' },
    { title: 'Summer Camp Scholarships', description: 'Free summer camps for first responder kids', url: 'https://www.summercamp.org', phone: '800-555-0205' },
    { title: 'Family Recreation Program', description: 'Free family activities and events', url: 'https://www.familyfun.org', phone: '800-555-0206' },
    { title: 'Surviving Children Fund', description: 'Educational support for children who lost a parent', url: 'https://www.survivingkids.org', phone: '800-555-0207' },
    { title: 'Spouse Employment Assistance', description: 'Job placement for first responder spouses', url: 'https://www.spousejobs.org', phone: '800-555-0208' },
    { title: 'Marriage Enrichment Program', description: 'Relationship support for first responder families', url: 'https://www.marriagehelp.org', phone: '800-555-0209' },
    { title: 'After-School Care Program', description: 'Free after-school childcare', url: 'https://www.afterschool.org', phone: '800-555-0210' },
    { title: 'Special Needs Family Support', description: 'Resources for families with special needs children', url: 'https://www.specialneeds.org', phone: '800-555-0211' },
    { title: 'Parenting Classes', description: 'Free parenting education and support groups', url: 'https://www.parentinghelp.org', phone: '800-555-0212' },
    { title: 'Family Vacation Assistance', description: 'Sponsored family vacations for first responders', url: 'https://www.familyvacation.org', phone: '800-555-0213' },
    { title: 'Grief Support for Children', description: 'Specialized grief counseling for kids', url: 'https://www.childgrief.org', phone: '800-555-0214' },
    { title: 'Emergency Childcare Services', description: 'Emergency childcare during crises', url: 'https://www.emergencychildcare.org', phone: '800-555-0215' },
    { title: 'Family Financial Planning', description: 'Family-focused financial planning services', url: 'https://www.familyfinance.org', phone: '800-555-0216' },
    { title: 'Birth & Adoption Support', description: 'Support for growing families', url: 'https://www.familygrowth.org', phone: '800-555-0217' },
    { title: 'Educational Tutoring Program', description: 'Free tutoring for first responder children', url: 'https://www.tutoring.org', phone: '800-555-0218' },
    { title: 'Family Legal Services', description: 'Legal assistance for family matters', url: 'https://www.familylegal.org', phone: '800-555-0219' },
  ],
  
  MentalHealth: [
    { title: 'PTSD Treatment Program', description: 'Specialized PTSD therapy for first responders', url: 'https://www.ptsdhelp.org', phone: '800-555-0300' },
    { title: '24/7 Crisis Hotline', description: 'Immediate mental health crisis support', url: 'https://www.crisishotline.org', phone: '988' },
    { title: 'Peer Support Program', description: 'Confidential peer-to-peer counseling', url: 'https://www.peersupport.org', phone: '800-555-0302' },
    { title: 'Stress Management Workshops', description: 'Free stress reduction and resilience training', url: 'https://www.stressmanagement.org', phone: '800-555-0303' },
    { title: 'Substance Abuse Recovery', description: 'Addiction treatment and recovery support', url: 'https://www.recoveryhelp.org', phone: '800-555-0304' },
    { title: 'Depression Support Groups', description: 'Support groups for depression and anxiety', url: 'https://www.depressionhelp.org', phone: '800-555-0305' },
    { title: 'Sleep Disorder Treatment', description: 'Treatment for insomnia and sleep issues', url: 'https://www.sleephelp.org', phone: '800-555-0306' },
    { title: 'Trauma Counseling', description: 'Individual and group trauma therapy', url: 'https://www.traumahelp.org', phone: '800-555-0307' },
    { title: 'Suicide Prevention Services', description: 'Suicide prevention and intervention', url: 'https://www.suicideprevention.org', phone: '988' },
    { title: 'Mindfulness & Meditation', description: 'Mindfulness training and meditation classes', url: 'https://www.mindfulness.org', phone: '800-555-0309' },
    { title: 'Anger Management Program', description: 'Anger management therapy and classes', url: 'https://www.angermanagement.org', phone: '800-555-0310' },
    { title: 'Relationship Counseling', description: 'Couples therapy for first responders', url: 'https://www.couplestherapy.org', phone: '800-555-0311' },
    { title: 'Retirement Transition Support', description: 'Mental health support during retirement', url: 'https://www.retirementhelp.org/mental', phone: '800-555-0312' },
    { title: 'Critical Incident Debriefing', description: 'Post-incident psychological support', url: 'https://www.debriefing.org', phone: '800-555-0313' },
    { title: 'Telehealth Therapy Services', description: 'Online mental health counseling', url: 'https://www.teletherapy.org', phone: '800-555-0314' },
    { title: 'Group Therapy Sessions', description: 'Free group counseling sessions', url: 'https://www.grouptherapy.org', phone: '800-555-0315' },
    { title: 'Wellness Coaching', description: 'Holistic wellness and mental health coaching', url: 'https://www.wellness.org', phone: '800-555-0316' },
    { title: 'Anxiety Treatment Program', description: 'Specialized anxiety disorder treatment', url: 'https://www.anxietyhelp.org', phone: '800-555-0317' },
    { title: 'Grief Counseling Services', description: 'Professional grief and loss counseling', url: 'https://www.griefcounseling.org', phone: '800-555-0318' },
    { title: 'Resilience Training', description: 'Mental toughness and resilience building', url: 'https://www.resilience.org', phone: '800-555-0319' },
  ],
  
  Medical: [
    { title: 'Occupational Health Clinic', description: 'Free occupational health screenings', url: 'https://www.occupationalhealth.org', phone: '800-555-0400' },
    { title: 'Cancer Screening Program', description: 'Free cancer screenings for first responders', url: 'https://www.cancerscreening.org', phone: '800-555-0401' },
    { title: 'Cardiovascular Health Program', description: 'Heart health monitoring and treatment', url: 'https://www.hearthealth.org', phone: '800-555-0402' },
    { title: 'Respiratory Disease Treatment', description: 'Treatment for respiratory conditions', url: 'https://www.respiratoryhealth.org', phone: '800-555-0403' },
    { title: 'Physical Therapy Services', description: 'Free physical therapy for job injuries', url: 'https://www.physicaltherapy.org', phone: '800-555-0404' },
    { title: 'Dental Care Program', description: 'Affordable dental care for first responders', url: 'https://www.dentalcare.org', phone: '800-555-0405' },
    { title: 'Vision Care Services', description: 'Free eye exams and glasses', url: 'https://www.visioncare.org', phone: '800-555-0406' },
    { title: 'Chronic Pain Management', description: 'Pain management and treatment programs', url: 'https://www.painmanagement.org', phone: '800-555-0407' },
    { title: 'Prescription Assistance Program', description: 'Help affording prescription medications', url: 'https://www.prescriptionhelp.org', phone: '800-555-0408' },
    { title: 'Hearing Loss Treatment', description: 'Hearing tests and hearing aid assistance', url: 'https://www.hearinghelp.org', phone: '800-555-0409' },
    { title: 'Orthopedic Services', description: 'Treatment for bone and joint injuries', url: 'https://www.orthopedic.org', phone: '800-555-0410' },
    { title: 'Preventive Health Screenings', description: 'Annual health checkups and screenings', url: 'https://www.preventivehealth.org', phone: '800-555-0411' },
    { title: 'Chiropractic Care Program', description: 'Free chiropractic adjustments', url: 'https://www.chiropractic.org', phone: '800-555-0412' },
    { title: 'Diabetes Management Program', description: 'Diabetes education and treatment', url: 'https://www.diabetescare.org', phone: '800-555-0413' },
    { title: 'Wellness & Fitness Program', description: 'Fitness center memberships and programs', url: 'https://www.fitness.org', phone: '800-555-0414' },
    { title: 'Sleep Apnea Treatment', description: 'Sleep study and CPAP equipment', url: 'https://www.sleepapnea.org', phone: '800-555-0415' },
    { title: 'Dermatology Services', description: 'Skin cancer screenings and treatment', url: 'https://www.dermatology.org', phone: '800-555-0416' },
    { title: 'Alternative Medicine Program', description: 'Acupuncture and massage therapy', url: 'https://www.alternativemed.org', phone: '800-555-0417' },
    { title: 'Immunization Services', description: 'Free vaccinations and immunizations', url: 'https://www.immunization.org', phone: '800-555-0418' },
    { title: 'Rehabilitation Services', description: 'Comprehensive injury rehabilitation', url: 'https://www.rehabilitation.org', phone: '800-555-0419' },
  ],
  
  Training: [
    { title: 'Career Transition Program', description: 'Job training for career changes', url: 'https://www.careertransition.org', phone: '800-555-0500' },
    { title: 'Technology Training', description: 'IT certification and technology courses', url: 'https://www.techtraining.org', phone: '800-555-0501' },
    { title: 'GI Bill Assistance', description: 'Help using educational benefits', url: 'https://www.gibill.org', phone: '800-555-0502' },
    { title: 'Trade Skills Training', description: 'Certification in skilled trades', url: 'https://www.tradeskills.org', phone: '800-555-0503' },
    { title: 'College Degree Programs', description: 'Tuition assistance for college', url: 'https://www.collegeprograms.org', phone: '800-555-0504' },
    { title: 'Continuing Education', description: 'Professional development courses', url: 'https://www.continuinged.org', phone: '800-555-0505' },
    { title: 'Entrepreneurship Training', description: 'Small business development training', url: 'https://www.entrepreneur.org', phone: '800-555-0506' },
    { title: 'Leadership Development', description: 'Leadership and management training', url: 'https://www.leadership.org', phone: '800-555-0507' },
    { title: 'Paramedic Certification', description: 'Advanced paramedic training programs', url: 'https://www.paramedictraining.org', phone: '800-555-0508' },
    { title: 'Fire Science Education', description: 'Fire science degree programs', url: 'https://www.firescience.org', phone: '800-555-0509' },
    { title: 'Criminal Justice Degree', description: 'Law enforcement degree programs', url: 'https://www.criminaljustice.org', phone: '800-555-0510' },
    { title: 'EMT Basic Training', description: 'Free EMT-Basic certification courses', url: 'https://www.emttraining.org', phone: '800-555-0511' },
    { title: 'Hazmat Certification', description: 'Hazardous materials handling training', url: 'https://www.hazmat.org', phone: '800-555-0512' },
    { title: 'Water Rescue Training', description: 'Swift water and dive rescue certification', url: 'https://www.waterrescue.org', phone: '800-555-0513' },
    { title: 'Incident Command Training', description: 'ICS and command structure training', url: 'https://www.incidentcommand.org', phone: '800-555-0514' },
    { title: 'Instructor Certification', description: 'Train-the-trainer programs', url: 'https://www.instructorcert.org', phone: '800-555-0515' },
    { title: 'Language Training', description: 'Foreign language courses for first responders', url: 'https://www.language.org', phone: '800-555-0516' },
    { title: 'Driver Training Program', description: 'Emergency vehicle operator courses', url: 'https://www.drivertraining.org', phone: '800-555-0517' },
    { title: 'Crisis Negotiation Training', description: 'Hostage and crisis negotiation courses', url: 'https://www.negotiation.org', phone: '800-555-0518' },
    { title: 'Technical Rescue Training', description: 'Advanced rescue techniques certification', url: 'https://www.techrescue.org', phone: '800-555-0519' },
  ],
  
  Housing: [
    { title: 'Affordable Housing Program', description: 'Low-income housing for first responders', url: 'https://www.affordablehousing.org', phone: '800-555-0600' },
    { title: 'First-Time Homebuyer Program', description: 'Down payment assistance for home purchase', url: 'https://www.homebuyer.org', phone: '800-555-0601' },
    { title: 'Emergency Shelter Services', description: 'Temporary housing during crises', url: 'https://www.emergency shelter.org', phone: '800-555-0602' },
    { title: 'Home Modification Program', description: 'Accessibility modifications for disabled', url: 'https://www.homemodification.org', phone: '800-555-0603' },
    { title: 'Foreclosure Prevention', description: 'Legal assistance to prevent foreclosure', url: 'https://www.foreclosureprevention.org', phone: '800-555-0604' },
    { title: 'Transitional Housing', description: 'Transitional housing for first responders', url: 'https://www.transitionalhousing.org', phone: '800-555-0605' },
    { title: 'Veterans Housing Assistance', description: 'VA home loan counseling', url: 'https://www.vahousing.org', phone: '800-555-0606' },
    { title: 'Energy Efficiency Program', description: 'Home weatherization and energy upgrades', url: 'https://www.energyefficiency.org', phone: '800-555-0607' },
    { title: 'Homelessness Prevention', description: 'Support to prevent homelessness', url: 'https://www.homelessnessprevention.org', phone: '800-555-0608' },
    { title: 'Rental Deposit Assistance', description: 'Help with rental security deposits', url: 'https://www.depositassistance.org', phone: '800-555-0609' },
    { title: 'Senior Housing Program', description: 'Affordable housing for retired responders', url: 'https://www.seniorhousing.org', phone: '800-555-0610' },
    { title: 'Home Repair Assistance', description: 'Grants for critical home repairs', url: 'https://www.homerepair.org', phone: '800-555-0611' },
    { title: 'Property Tax Relief', description: 'Property tax exemptions and relief', url: 'https://www.propertytax.org', phone: '800-555-0612' },
    { title: 'Mortgage Refinancing Help', description: 'Assistance with mortgage refinancing', url: 'https://www.refinancehelp.org', phone: '800-555-0613' },
    { title: 'Relocation Assistance', description: 'Moving costs for job relocation', url: 'https://www.relocation.org', phone: '800-555-0614' },
    { title: 'Fair Housing Services', description: 'Protection against housing discrimination', url: 'https://www.fairhousing.org', phone: '800-555-0615' },
    { title: 'Dormitory Housing', description: 'Shared housing for single first responders', url: 'https://www.dormhousing.org', phone: '800-555-0616' },
    { title: 'Disability Housing Support', description: 'Specialized housing for disabled responders', url: 'https://www.disabilityhousing.org', phone: '800-555-0617' },
    { title: 'Rural Housing Programs', description: 'USDA housing programs for rural areas', url: 'https://www.ruralhousing.org', phone: '800-555-0618' },
    { title: 'Homeownership Counseling', description: 'Education on homebuying process', url: 'https://www.homeownership.org', phone: '800-555-0619' },
  ],
  
  Legal: [
    { title: 'Free Legal Consultation', description: 'Initial legal consultation at no cost', url: 'https://www.freelegal.org', phone: '800-555-0700' },
    { title: 'Divorce & Family Law', description: 'Legal assistance for family law matters', url: 'https://www.familylaw.org', phone: '800-555-0701' },
    { title: 'Disability Rights Advocacy', description: 'Legal support for disability claims', url: 'https://www.disabilityrights.org', phone: '800-555-0702' },
    { title: 'Employment Law Services', description: 'Legal help for workplace issues', url: 'https://www.employmentlaw.org', phone: '800-555-0703' },
    { title: 'Estate Planning', description: 'Wills, trusts, and estate planning', url: 'https://www.estateplanning.org', phone: '800-555-0704' },
    { title: 'Criminal Defense Services', description: 'Legal defense for criminal charges', url: 'https://www.criminaldefense.org', phone: '800-555-0705' },
    { title: 'Civil Rights Protection', description: 'Legal advocacy for civil rights', url: 'https://www.civilrights.org', phone: '800-555-0706' },
    { title: 'Benefits Appeals Assistance', description: 'Help appealing denied benefits', url: 'https://www.benefitsappeals.org', phone: '800-555-0707' },
    { title: 'Immigration Legal Services', description: 'Immigration law assistance', url: 'https://www.immigration.org', phone: '800-555-0708' },
    { title: 'Consumer Protection Law', description: 'Legal help for consumer issues', url: 'https://www.consumerprotection.org', phone: '800-555-0709' },
    { title: 'Workers Compensation Claims', description: 'Legal support for workers comp claims', url: 'https://www.workerscomp.org', phone: '800-555-0710' },
    { title: 'Bankruptcy Legal Aid', description: 'Legal assistance for bankruptcy filing', url: 'https://www.bankruptcyaid.org', phone: '800-555-0711' },
    { title: 'Tenant Rights Services', description: 'Legal help for renters', url: 'https://www.tenantrights.org', phone: '800-555-0712' },
    { title: 'Veteran Benefits Law', description: 'Legal help with VA benefits', url: 'https://www.veteranbenefitslaw.org', phone: '800-555-0713' },
    { title: 'Personal Injury Claims', description: 'Legal representation for injuries', url: 'https://www.personalinjury.org', phone: '800-555-0714' },
    { title: 'Contract Review Services', description: 'Legal review of contracts', url: 'https://www.contractreview.org', phone: '800-555-0715' },
    { title: 'Expungement Services', description: 'Legal help clearing criminal records', url: 'https://www.expungement.org', phone: '800-555-0716' },
    { title: 'Small Business Legal Help', description: 'Legal services for small business owners', url: 'https://www.businesslaw.org', phone: '800-555-0717' },
    { title: 'Mediation Services', description: 'Alternative dispute resolution', url: 'https://www.mediation.org', phone: '800-555-0718' },
    { title: 'Guardianship Legal Aid', description: 'Legal help establishing guardianship', url: 'https://www.guardianship.org', phone: '800-555-0719' },
  ],
};

async function seedComprehensiveResources() {
  console.log('🌱 Starting comprehensive resource seeding...');
  console.log(`Creating resources for ${ALL_STATES.length} states across ${Object.keys(RESOURCE_TEMPLATES).length} categories`);
  
  let totalCreated = 0;
  
  // For each state, create resources from each category
  for (const state of ALL_STATES) {
    console.log(`\n📍 Seeding resources for ${state}...`);
    
    for (const [category, templates] of Object.entries(RESOURCE_TEMPLATES)) {
      // Create all 20 resources for this category in this state
      for (const template of templates) {
        try {
          await createResource({
            title: `${state} ${template.title}`,
            summary: template.description,
            category: category,
            contactWeb: template.url,
            contactPhone: template.phone,
            responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'LawEnforcement', 'Dispatcher'],
            eligibleStates: [state],
            veteranEligible: true,
            familyEligible: true,
          });
          totalCreated++;
        } catch (error) {
          console.error(`Error creating resource for ${state} - ${category}:`, error);
        }
      }
    }
  }
  
  console.log(`\n✅ Successfully seeded ${totalCreated} resources!`);
  console.log(`📊 Breakdown: ${ALL_STATES.length} states × ${Object.keys(RESOURCE_TEMPLATES).length} categories × 20 resources`);
}

// Run the seeding function
seedComprehensiveResources()
  .then(() => {
    console.log('\n🎉 Comprehensive resource seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  });
