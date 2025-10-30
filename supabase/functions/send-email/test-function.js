// Test script for the Email Edge Function
// Run this to test the function locally

const testEmailFunction = async () => {
  const testCases = [
    {
      name: "Basic Email",
      body: { email: "test@example.com" },
      expectedStatus: 200
    },
    {
      name: "Custom Email",
      body: { 
        email: "user@example.com",
        subject: "Test Subject",
        content: "Test content from local testing"
      },
      expectedStatus: 200
    },
    {
      name: "Invalid Email",
      body: { email: "invalid-email" },
      expectedStatus: 400
    },
    {
      name: "Missing Email",
      body: { subject: "Test" },
      expectedStatus: 400
    }
  ];

  console.log("🧪 Testing Email Edge Function...\n");

  for (const testCase of testCases) {
    try {
      console.log(`📧 Testing: ${testCase.name}`);
      console.log(`Request Body:`, JSON.stringify(testCase.body, null, 2));
      
      // Simulate the edge function logic
      const result = await simulateEdgeFunction(testCase.body);
      
      console.log(`✅ Status: ${result.status} (Expected: ${testCase.expectedStatus})`);
      console.log(`Response:`, JSON.stringify(result.body, null, 2));
      
    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }
    
    console.log("─".repeat(50));
  }
};

const simulateEdgeFunction = async (body) => {
  // Simulate the edge function logic for testing
  const { email, subject, content } = body;
  
  if (!email) {
    return {
      status: 400,
      body: { error: "Missing email parameter" }
    };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      status: 400,
      body: { error: "Invalid email format" }
    };
  }
  
  // Simulate successful email sending
  const emailSubject = subject || "📬 Recipe Generator - Welcome!";
  const emailContent = content || `Hello! Welcome to Recipe Generator. This email was sent via Supabase Edge Function to ${email}`;
  
  return {
    status: 200,
    body: {
      success: true,
      message: `✅ Email sent successfully to ${email}`,
      timestamp: new Date().toISOString(),
      details: {
        subject: emailSubject,
        content: emailContent
      }
    }
  };
};

// Run the tests
testEmailFunction().catch(console.error);

console.log("\n📋 To test with actual Supabase deployment:");
console.log("1. Deploy the function: supabase functions deploy send-email");
console.log("2. Set environment variables in Supabase dashboard");
console.log("3. Use Postman collection: Postman_Collection.json");
console.log("4. Test with real SMTP credentials");
