// MongoDB Data Recovery Script
// Run this to fetch staging modules from MongoDB and save to local file

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// MongoDB Connection String (will be provided by user)
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://drpushpakai_db_user:TLI7RLci6rW6DAxw@cluster1.xobziuu.mongodb.net/?appName=Cluster1';

// Define schemas
const StagingModuleSchema = new mongoose.Schema({
    id: String,
    title: String,
    features: mongoose.Schema.Types.Mixed,
    llmConfig: mongoose.Schema.Types.Mixed
});

const CalculatorModuleSchema = new mongoose.Schema({
    id: String,
    title: String,
    inputs: mongoose.Schema.Types.Mixed,
    formula: String,
    scoreRanges: mongoose.Schema.Types.Mixed
});

const StagingModule = mongoose.model('StagingModule', StagingModuleSchema);
const CalculatorModule = mongoose.model('CalculatorModule', CalculatorModuleSchema);

async function fetchAndExport() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Fetch staging modules
        const stagingModules = await StagingModule.find();
        console.log(`Found ${stagingModules.length} staging modules`);

        // Fetch calculator modules
        const calculatorModules = await CalculatorModule.find();
        console.log(`Found ${calculatorModules.length} calculator modules`);

        // Read current db.json
        const dbPath = path.join(__dirname, 'db.json');
        const currentDb = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

        // Update with MongoDB data
        currentDb.stagingModules = stagingModules.map(m => ({
            id: m.id,
            title: m.title,
            features: m.features || [],
            llmConfig: m.llmConfig || {}
        }));

        currentDb.calculatorModules = calculatorModules.map(m => ({
            id: m.id,
            title: m.title,
            inputs: m.inputs || [],
            formula: m.formula || '',
            scoreRanges: m.scoreRanges || []
        }));

        // Write updated db.json
        fs.writeFileSync(dbPath, JSON.stringify(currentDb, null, 2), 'utf8');
        console.log('✅ Data exported to db.json');
        console.log(`   - ${stagingModules.length} staging modules`);
        console.log(`   - ${calculatorModules.length} calculator modules`);

        await mongoose.disconnect();
        console.log('✅ Disconnected from MongoDB');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

fetchAndExport();
