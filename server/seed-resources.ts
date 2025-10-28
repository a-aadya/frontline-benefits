import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { resources } from '../shared/schema';

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const sampleResources = [
  // Firefighter-specific resources
  {
    title: 'Firefighter Cancer Support Program',
    summary: 'Specialized cancer screening and treatment for firefighters exposed to carcinogens',
    description: 'Comprehensive cancer support including early detection screening, treatment coverage, and support groups for firefighters diagnosed with occupational cancers.',
    category: 'Medical',
    responderRoles: ['Firefighter'],
    eligibleStates: ['CA', 'TX', 'FL', 'NY'],
    familyEligible: false,
    veteranEligible: true,
    deadline: '2026-03-31',
    applicationUrl: 'https://example.com/firefighter-cancer'
  },
  {
    title: 'IAFF Behavioral Health Initiative',
    summary: 'Mental health resources specifically for fire service personnel',
    description: 'Free confidential counseling, peer support, and crisis intervention for active and retired firefighters dealing with PTSD, depression, or substance abuse.',
    category: 'MentalHealth',
    responderRoles: ['Firefighter'],
    eligibleStates: null,
    familyEligible: true,
    veteranEligible: false,
    applicationUrl: 'https://example.com/iaff-behavioral'
  },
  
  // EMT/Paramedic resources
  {
    title: 'EMS Tuition Reimbursement Program',
    summary: 'Education assistance for EMTs pursuing paramedic certification',
    description: 'Up to $15,000 in tuition reimbursement for EMTs enrolled in accredited paramedic programs. Covers tuition, books, and certification exam fees.',
    category: 'Training',
    responderRoles: ['EMT', 'Paramedic'],
    eligibleStates: ['CA', 'TX', 'FL'],
    familyEligible: false,
    veteranEligible: true,
    deadline: '2025-12-15',
    applicationUrl: 'https://example.com/ems-tuition'
  },
  {
    title: 'Critical Incident Stress Management',
    summary: 'Immediate psychological support after traumatic calls',
    description: 'Rapid response mental health services for EMS personnel after critical incidents. 24/7 hotline, peer support, and professional counseling.',
    category: 'MentalHealth',
    responderRoles: ['EMT', 'Paramedic'],
    eligibleStates: null,
    familyEligible: false,
    veteranEligible: false,
    applicationUrl: 'https://example.com/cism'
  },
  
  // Law Enforcement resources
  {
    title: 'Officer Wellness Program',
    summary: 'Comprehensive physical and mental health support for law enforcement',
    description: 'Annual health screenings, fitness programs, nutrition counseling, and confidential mental health services for active duty officers.',
    category: 'Medical',
    responderRoles: ['Law Enforcement'],
    eligibleStates: null,
    familyEligible: true,
    veteranEligible: true,
    applicationUrl: 'https://example.com/officer-wellness'
  },
  {
    title: 'Law Enforcement Education Fund',
    summary: 'College scholarships for children of police officers',
    description: 'Merit-based scholarships ranging from $2,000-$10,000 for dependent children of active or retired law enforcement officers.',
    category: 'Financial',
    responderRoles: ['Law Enforcement'],
    eligibleStates: ['CA', 'NY', 'TX', 'FL', 'IL'],
    familyEligible: true,
    veteranEligible: false,
    deadline: '2025-06-30',
    applicationUrl: 'https://example.com/le-education'
  },
  
  // Dispatcher resources
  {
    title: '911 Dispatcher Resilience Training',
    summary: 'Stress management and resilience building for telecommunicators',
    description: 'Evidence-based training in stress reduction, mindfulness, and resilience for 911 dispatchers dealing with vicarious trauma.',
    category: 'Training',
    responderRoles: ['Dispatcher'],
    eligibleStates: null,
    familyEligible: false,
    veteranEligible: false,
    applicationUrl: 'https://example.com/dispatcher-resilience'
  },
  {
    title: 'Emergency Telecommunications Scholarship',
    summary: 'Education assistance for dispatchers pursuing advancement',
    description: 'Scholarships and grants for dispatchers seeking certifications, associate degrees, or bachelor degrees in emergency management or related fields.',
    category: 'Financial',
    responderRoles: ['Dispatcher'],
    eligibleStates: ['CA', 'TX', 'FL', 'NY'],
    familyEligible: true,
    veteranEligible: true,
    deadline: '2025-09-01',
    applicationUrl: 'https://example.com/dispatcher-scholarship'
  },
  
  // Multi-role resources
  {
    title: 'First Responder Housing Assistance',
    summary: 'Down payment assistance and favorable mortgages for first responders',
    description: 'Special mortgage programs with reduced interest rates and down payment assistance grants up to $25,000 for first responders purchasing homes.',
    category: 'Housing',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement', 'Dispatcher'],
    eligibleStates: ['CA', 'TX', 'FL', 'NY', 'IL', 'PA'],
    familyEligible: true,
    veteranEligible: true,
    applicationUrl: 'https://example.com/housing-assistance'
  },
  {
    title: 'Line of Duty Death Benefits',
    summary: 'Financial support for families of fallen first responders',
    description: 'Federal and state death benefits, immediate financial assistance, scholarship programs, and ongoing family support for survivors of first responders killed in the line of duty.',
    category: 'Financial',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement'],
    eligibleStates: null,
    familyEligible: true,
    veteranEligible: false,
    applicationUrl: 'https://example.com/lodd-benefits'
  },
  {
    title: 'First Responder Childcare Grant',
    summary: 'Subsidized childcare for first responder families',
    description: 'Monthly childcare subsidies ranging from $200-$800 to help first responder families afford quality childcare during irregular shift work.',
    category: 'Financial',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement', 'Dispatcher'],
    eligibleStates: ['CA', 'NY', 'MA', 'WA'],
    familyEligible: true,
    veteranEligible: false,
    deadline: '2025-11-30',
    applicationUrl: 'https://example.com/childcare-grant'
  },
  
  // Veteran-eligible resources
  {
    title: 'Veteran First Responder Transition Program',
    summary: 'Career transition support for military veterans entering fire/EMS/police',
    description: 'Comprehensive program helping veterans transition to civilian first responder careers. Includes certification assistance, job placement, and mentorship.',
    category: 'Training',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement'],
    eligibleStates: null,
    familyEligible: false,
    veteranEligible: true,
    applicationUrl: 'https://example.com/veteran-transition'
  },
  {
    title: 'Peer Support Network for First Responders',
    summary: 'Confidential peer-to-peer support and crisis intervention',
    description: 'Nationwide network of trained peer supporters who understand first responder culture. Available 24/7 for confidential conversations and crisis support.',
    category: 'MentalHealth',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement', 'Dispatcher'],
    eligibleStates: null,
    familyEligible: false,
    veteranEligible: true,
    applicationUrl: 'https://example.com/peer-support'
  },
  {
    title: 'First Responder Legal Defense Fund',
    summary: 'Legal assistance for first responders facing on-duty litigation',
    description: 'Free legal consultation and defense fund assistance for first responders involved in job-related legal proceedings or civil suits.',
    category: 'Legal',
    responderRoles: ['Firefighter', 'EMT', 'Paramedic', 'Law Enforcement'],
    eligibleStates: null,
    familyEligible: false,
    veteranEligible: false,
    applicationUrl: 'https://example.com/legal-defense'
  }
];

async function seedResources() {
  console.log('🌱 Starting resource seeding...');
  
  try {
    for (const resource of sampleResources) {
      await db.insert(resources).values(resource);
      console.log(`✅ Added: ${resource.title}`);
    }
    
    console.log(`\n🎉 Successfully seeded ${sampleResources.length} First Responder resources!`);
  } catch (error) {
    console.error('❌ Error seeding resources:', error);
    throw error;
  }
}

seedResources();
