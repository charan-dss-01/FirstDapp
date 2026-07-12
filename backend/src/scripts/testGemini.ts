import dotenv from 'dotenv';
import path from 'path';
import { analyzeWasteImage } from '../services/geminiService';

// Load env variables
dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function runTest() {
  console.log('--- Testing Gemini AI Waste Analysis Service ---');
  console.log('API Key configured:', !!process.env.GEMINI_API_KEY);

  // Generate a mock 1x1 pixel JPEG buffer
  const mockImageBuffer = Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64'
  );

  console.log('\n1. Testing with Rice Husk hint...');
  try {
    const result1 = await analyzeWasteImage(mockImageBuffer, 'image/jpeg', 'Rice Husk');
    console.log('Result:', JSON.stringify(result1, null, 2));
  } catch (error) {
    console.error('Error testing Rice Husk:', error);
  }

  console.log('\n2. Testing with Sugarcane Bagasse hint...');
  try {
    const result2 = await analyzeWasteImage(mockImageBuffer, 'image/jpeg', 'Sugarcane Bagasse');
    console.log('Result:', JSON.stringify(result2, null, 2));
  } catch (error) {
    console.error('Error testing Sugarcane Bagasse:', error);
  }

  console.log('\n3. Testing with Generic hint...');
  try {
    const result3 = await analyzeWasteImage(mockImageBuffer, 'image/jpeg', 'Banana Leaf Stalks');
    console.log('Result:', JSON.stringify(result3, null, 2));
  } catch (error) {
    console.error('Error testing Generic:', error);
  }

  console.log('\n--- Gemini Service Test Complete ---');
}

runTest();
