import fs from "fs";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

// Load raw Playwright codegen output from file
const rawCode = fs.readFileSync("playwright-codegen.js", "utf-8");

async function convertToReadable() {
  const prompt = `
You are a QA assistant. Convert the following Playwright codegen script into ONLY Gherkin syntax.
Do not include any textual description, explanations, or human-readable steps.
Output strictly in Gherkin format with Feature, Scenario, Given, When, Then.

Playwright code:
${rawCode}
`;

  try {
    const response = await axios.post(process.env.API_URL, {
      role: "user",
      content: prompt,
    });

    console.log("✅ Human-readable test case:\n");
    console.log(response.data.result); // Adjust based on your API's response structure
  } catch (error) {
    console.error(`❌ API call failed: ${error.message}`);
  }
}

convertToReadable().catch(console.error);