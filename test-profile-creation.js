// test-profile-creation.js
// Simple test script to verify profile creation

const SUPABASE_URL = 'https://ynvxmnlnswkpankwgetw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inludnhtbmxuc3drcGFua3dnZXR3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDcyOTA3NjksImV4cCI6MjA2Mjg2Njc2OX0.2fkg4YshTjeP3afzvl2jfWJ3mauQIPZN17sQxgKBhxE';

async function testProfileCreation() {
    try {
        // First, let's check if we can get organizations
        const orgResponse = await fetch(`${SUPABASE_URL}/rest/v1/organizations?select=*`, {
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        
        const orgData = await orgResponse.json();
        console.log('Organizations:', orgData);
        
        if (orgData.length === 0) {
            console.log('No organizations found, creating default...');
            const createOrgResponse = await fetch(`${SUPABASE_URL}/rest/v1/organizations`, {
                method: 'POST',
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                    'Content-Type': 'application/json',
                    'Prefer': 'return=representation'
                },
                body: JSON.stringify({
                    name: 'Default Organization'
                })
            });
            
            const newOrgData = await createOrgResponse.json();
            console.log('Created organization:', newOrgData);
        }
        
        // Now let's try to create a test profile
        const profileData = {
            first_name: 'Test', // Use first_name
            last_name: 'User', // Use last_name
            email: 'test@example.com', // Use email
            organization_id: orgData.length > 0 ? orgData[0].id : (await fetch(`${SUPABASE_URL}/rest/v1/organizations?select=id&limit=1`, {
                headers: {
                    'apikey': SUPABASE_KEY,
                    'Authorization': `Bearer ${SUPABASE_KEY}`,
                    'Content-Type': 'application/json'
                }
            }).then(r => r.json()).then(d => d[0].id)),
            updated_at: new Date().toISOString()
        };
        
        console.log('Creating profile with data:', profileData);
        
        const profileResponse = await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
            method: 'POST',
            headers: {
                'apikey': SUPABASE_KEY,
                'Authorization': `Bearer ${SUPABASE_KEY}`,
                'Content-Type': 'application/json',
                'Prefer': 'return=representation'
            },
            body: JSON.stringify(profileData)
        });
        
        const profileResult = await profileResponse.json();
        console.log('Profile creation result:', profileResult);
        
        if (profileResponse.ok) {
            console.log('Profile created successfully!');
        } else {
            console.error('Failed to create profile:', profileResult);
        }
    } catch (error) {
        console.error('Error in test:', error);
    }
}

testProfileCreation();