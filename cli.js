#!/usr/bin/env node

import { exec } from "child_process";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { program } from "commander";
import chalk from "chalk";
import figlet from "figlet";
import inquirer from "inquirer";
import axios from "axios";

dotenv.config();

program
  .name("QualiGen")
  .description("CLI tool for recording Playwright scripts and generating Gherkin feature files.")
  .version("1.0.0")
  .option("-u, --url <url>", "URL to record", "https://example.com")
  .option("-o, --output <file>", "Output file for Playwright script", "playwright-codegen.js")
  .option("-d, --dir <directory>", "Output directory for Gherkin feature file", "./")
  .option("--headless", "Run in headless mode", false);

program.parse(process.argv);

const options = program.opts();

// Display a banner
console.log(chalk.blue(figlet.textSync("QualiGen", { horizontalLayout: "full" })));

function launchRecorder(url, fileName, headless) {
  return new Promise((resolve, reject) => {
    const outputPath = path.join(process.cwd(), fileName);
    const headlessFlag = headless ? "--headless" : "";
    const command = `npx playwright codegen --channel=chrome ${headlessFlag} --target javascript --output ${outputPath} ${url}`;

    const recorder = exec(command);

    recorder.on("close", (code) => {
      if (code === 0) {
        console.log(`Playwright codegen completed. Output saved to ${outputPath}`);
        resolve(outputPath);
      } else {
        reject(new Error(`Playwright codegen failed with code ${code}`));
      }
    });
  });
}

async function callCustomAPI(prompt) {
  try {
    const response = await axios.post("/chat", {
      role: "user",
      content: prompt,
    });
    return response.data.result; // Adjust based on your API's response structure
  } catch (error) {
    throw new Error(`API call failed: ${error.message}`);
  }
}

async function convertToReliable(rawCode, featureContent, outputDir) {
  const prompt = `
You are a QA assistant. Using the following Playwright codegen script and Gherkin feature file, generate the most reliable and optimized step definitions for the test.
Output strictly code with inline comments only. Do not include any textual description, explanations, or human-readable steps.

Playwright code:
${rawCode}

Gherkin feature file:
${featureContent}
`


  const stepsContent = await callCustomAPI(prompt);

  const stepsPath = path.join(outputDir.replace("features", "step_definitions"), "test.steps.js");
  fs.mkdirSync(path.dirname(stepsPath), { recursive: true });
  fs.writeFileSync(stepsPath, stepsContent, "utf-8");

  console.log(chalk.green(`✅ Reliable step definitions generated at: ${stepsPath}`));
}

async function convertToReadable(rawCode, outputDir) {
  const prompt = `
You are a QA assistant. Convert the following Playwright codegen script into a Gherkin scenario only.

Playwright code:
${rawCode}
`;

  let gherkin = await callCustomAPI(prompt);

  // Remove any unwanted markdown syntax like ```gherkin
  gherkin = gherkin.replace(/```gherkin|```/g, '').trim();

  const featureFilePath = path.join(outputDir, "test.feature");
  fs.writeFileSync(featureFilePath, gherkin, "utf-8");
  console.log(`✅ Gherkin feature file saved to ${featureFilePath}`);
}

async function generateFeatureAndSteps(url, outputDir, rawCode) {
  const prompt = `
You are a QA assistant. Convert the following Playwright codegen script into a Gherkin scenario only.

Playwright code:
${rawCode}
`;

  const featureContent = await callCustomAPI(prompt);

  const featurePath = path.join(outputDir, "test.feature");
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(featurePath, featureContent, "utf-8");
  console.log(chalk.green(`✅ Feature file generated at: ${featurePath}`));

  await convertToReliable(rawCode, featureContent, outputDir);
}

// Interactive mode
async function interactiveMode() {
  const answers = await inquirer.prompt([
    {
      type: "input",
      name: "url",
      message: "Enter the URL to record:",
      default: "https://example.com",
    },
    {
      type: "input",
      name: "output",
      message: "Enter the output file name for the Playwright script:",
      default: "playwright-codegen.js",
    },
    {
      type: "input",
      name: "dir",
      message: "Enter the output directory for the Gherkin feature file:",
      default: "./",
    },
    {
      type: "confirm",
      name: "headless",
      message: "Run in headless mode?",
      default: false,
    },
    {
      type: "confirm",
      name: "run",
      message: "Do you want to run the generated tests?",
      default: false,
    },
  ]);

  return answers;
}

(async () => {
  try {
    if (process.argv.length === 2) {
      console.log("Entering interactive mode...");
      const answers = await interactiveMode();
      options.url = answers.url;
      options.output = answers.output;
      options.dir = answers.dir;
      options.headless = answers.headless;
      options.run = answers.run;
    }

    const rawCodePath = await launchRecorder(options.url, options.output, options.headless);
    const rawCode = fs.readFileSync(rawCodePath, "utf-8");
    await generateFeatureAndSteps(options.url, options.dir, rawCode);
    if (options.run) {
      await runTests();
    }
  } catch (error) {
    console.error(`❌ ${error.message}`);
  }
})();
