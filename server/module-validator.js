/**
 * Module Validator
 * Validates staging module JSON structure before import
 */

const { v4: uuidv4, validate: isValidUUID } = require('uuid');

/**
 * Validates a staging module object
 * @param {Object} module - The module to validate
 * @param {Array} existingModules - Existing modules in the database
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateStagingModule(module, existingModules = []) {
    const errors = [];

    // Required fields
    if (!module.id || typeof module.id !== 'string' || module.id.trim() === '') {
        errors.push('Module must have a valid "id" field (non-empty string)');
    } else if (existingModules.some(m => m.id === module.id)) {
        errors.push(`Module ID "${module.id}" already exists. Please use a unique ID or remove the existing module first.`);
    }

    if (!module.title || typeof module.title !== 'string' || module.title.trim() === '') {
        errors.push('Module must have a non-empty "title" field (string)');
    }

    if (!module.category || typeof module.category !== 'string') {
        errors.push('Module must have a "category" field (string)');
    }

    // Optional but typed fields
    if (module.mainCategory && typeof module.mainCategory !== 'string') {
        errors.push('"mainCategory" must be a string');
    }

    if (module.subCategory && typeof module.subCategory !== 'string') {
        errors.push('"subCategory" must be a string');
    }

    if (module.tabOrder !== undefined && typeof module.tabOrder !== 'number') {
        errors.push('"tabOrder" must be a number');
    }

    if (module.tabName !== undefined && typeof module.tabName !== 'string') {
        errors.push('"tabName" must be a string');
    }

    if (module.modality !== undefined && typeof module.modality !== 'string') {
        errors.push('"modality" must be a string');
    }

    if (module.informationContent !== undefined && typeof module.informationContent !== 'string') {
        errors.push('"informationContent" must be a string');
    }

    // Validate parent-child relationship
    if (module.parentModuleId) {
        if (typeof module.parentModuleId !== 'string') {
            errors.push('"parentModuleId" must be a string');
        } else if (typeof module.parentModuleId !== 'string' || module.parentModuleId.trim() === '') {
            errors.push('"parentModuleId" must be a non-empty string');
        } else if (module.parentModuleId === module.id) {
            errors.push('Module cannot be its own parent (circular reference)');
        }
    }

    // Validate features array
    if (!module.features) {
        errors.push('Module must have a "features" array (can be empty)');
    } else if (!Array.isArray(module.features)) {
        errors.push('"features" must be an array');
    } else {
        module.features.forEach((feature, idx) => {
            const featureErrors = validateFeature(feature, `features[${idx}]`);
            errors.push(...featureErrors);
        });
    }

    // Validate LLM config if present
    if (module.llmConfig) {
        const llmErrors = validateLLMConfig(module.llmConfig);
        errors.push(...llmErrors);
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validates a feature object recursively
 * @param {Object} feature - The feature to validate
 * @param {string} path - Path for error messages
 * @returns {string[]} Array of error messages
 */
function validateFeature(feature, path = 'feature') {
    const errors = [];

    if (!feature.id || typeof feature.id !== 'string') {
        errors.push(`${path}: must have a valid "id" field (string)`);
    }

    if (!feature.label || typeof feature.label !== 'string') {
        errors.push(`${path}: must have a "label" field (string)`);
    }

    const validTypes = ['text', 'number', 'select', 'radio', 'checkbox'];
    if (!feature.type || !validTypes.includes(feature.type)) {
        errors.push(`${path}: "type" must be one of: ${validTypes.join(', ')}`);
    }

    // Validate optional fields
    if (feature.reportText !== undefined && typeof feature.reportText !== 'string') {
        errors.push(`${path}: "reportText" must be a string`);
    }

    if (feature.reportFormat !== undefined) {
        const validFormats = ['inline', 'stacked', 'bulleted', 'numbered', 'semicolon'];
        if (!validFormats.includes(feature.reportFormat)) {
            errors.push(`${path}: "reportFormat" must be one of: ${validFormats.join(', ')}`);
        }
    }

    if (feature.layout !== undefined) {
        const validLayouts = ['default', 'vertical', 'horizontal_stacked', 'compact'];
        if (!validLayouts.includes(feature.layout)) {
            errors.push(`${path}: "layout" must be one of: ${validLayouts.join(', ')}`);
        }
    }

    if (feature.optional !== undefined && typeof feature.optional !== 'boolean') {
        errors.push(`${path}: "optional" must be a boolean`);
    }

    // Validate options for selectable types
    if (['select', 'radio', 'checkbox'].includes(feature.type)) {
        if (!feature.options || !Array.isArray(feature.options)) {
            errors.push(`${path}: must have an "options" array for type "${feature.type}"`);
        } else {
            feature.options.forEach((option, idx) => {
                const optionErrors = validateOption(option, `${path}.options[${idx}]`);
                errors.push(...optionErrors);
            });
        }
    }

    // Validate sub-features recursively
    if (feature.subFeatures) {
        if (!Array.isArray(feature.subFeatures)) {
            errors.push(`${path}: "subFeatures" must be an array`);
        } else {
            feature.subFeatures.forEach((subFeature, idx) => {
                const subErrors = validateFeature(subFeature, `${path}.subFeatures[${idx}]`);
                errors.push(...subErrors);
            });
        }
    }

    return errors;
}

/**
 * Validates an option object
 * @param {Object} option - The option to validate
 * @param {string} path - Path for error messages
 * @returns {string[]} Array of error messages
 */
function validateOption(option, path = 'option') {
    const errors = [];

    if (!option.id || typeof option.id !== 'string') {
        errors.push(`${path}: must have a valid "id" field (string)`);
    }

    if (!option.label || typeof option.label !== 'string') {
        errors.push(`${path}: must have a "label" field (string)`);
    }

    if (!option.value || typeof option.value !== 'string') {
        errors.push(`${path}: must have a "value" field (string)`);
    }

    if (option.stageTag !== undefined && typeof option.stageTag !== 'string') {
        errors.push(`${path}: "stageTag" must be a string`);
    }

    if (option.reportText !== undefined && typeof option.reportText !== 'string') {
        errors.push(`${path}: "reportText" must be a string`);
    }

    // Validate sub-features recursively
    if (option.subFeatures) {
        if (!Array.isArray(option.subFeatures)) {
            errors.push(`${path}: "subFeatures" must be an array`);
        } else {
            option.subFeatures.forEach((subFeature, idx) => {
                const subErrors = validateFeature(subFeature, `${path}.subFeatures[${idx}]`);
                errors.push(...subErrors);
            });
        }
    }

    return errors;
}

/**
 * Validates LLM configuration object
 * @param {Object} llmConfig - The LLM config to validate
 * @returns {string[]} Array of error messages
 */
function validateLLMConfig(llmConfig) {
    const errors = [];

    if (typeof llmConfig !== 'object' || llmConfig === null) {
        errors.push('llmConfig must be an object');
        return errors;
    }

    if (llmConfig.systemInstruction !== undefined && typeof llmConfig.systemInstruction !== 'string') {
        errors.push('llmConfig.systemInstruction must be a string');
    }

    if (llmConfig.outputContract !== undefined && typeof llmConfig.outputContract !== 'string') {
        errors.push('llmConfig.outputContract must be a string');
    }

    if (llmConfig.styleGuide !== undefined && typeof llmConfig.styleGuide !== 'string') {
        errors.push('llmConfig.styleGuide must be a string');
    }

    if (llmConfig.rules !== undefined) {
        if (!Array.isArray(llmConfig.rules)) {
            errors.push('llmConfig.rules must be an array');
        } else if (!llmConfig.rules.every(r => typeof r === 'string')) {
            errors.push('llmConfig.rules must be an array of strings');
        }
    }

    if (llmConfig.fewShotExamples !== undefined) {
        if (!Array.isArray(llmConfig.fewShotExamples)) {
            errors.push('llmConfig.fewShotExamples must be an array');
        } else {
            llmConfig.fewShotExamples.forEach((example, idx) => {
                if (!example.input || typeof example.input !== 'string') {
                    errors.push(`llmConfig.fewShotExamples[${idx}]: must have "input" (string)`);
                }
                if (!example.output || typeof example.output !== 'string') {
                    errors.push(`llmConfig.fewShotExamples[${idx}]: must have "output" (string)`);
                }
            });
        }
    }

    return errors;
}

/**
 * Detects circular parent-child references
 * @param {Object} module - Module to check
 * @param {Array} allModules - All modules including the new one
 * @returns {boolean} True if circular reference detected
 */
function hasCircularReference(module, allModules) {
    if (!module.parentModuleId) return false;

    const visited = new Set([module.id]);
    let currentParentId = module.parentModuleId;

    while (currentParentId) {
        if (visited.has(currentParentId)) {
            return true; // Circular reference detected
        }
        visited.add(currentParentId);
        const parent = allModules.find(m => m.id === currentParentId);
        currentParentId = parent?.parentModuleId;
    }

    return false;
}

/**
 * Validates a calculator module object
 * @param {Object} calc - The calculator to validate
 * @param {Array} existingCalculators - Existing calculators in the database
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateCalculatorModule(calc, existingCalculators = []) {
    const errors = [];

    // Required fields
    if (!calc.id || typeof calc.id !== 'string') {
        errors.push('Calculator must have a valid "id" field (string)');
    } else if (existingCalculators.some(c => c.id === calc.id)) {
        errors.push(`Calculator ID "${calc.id}" already exists.`);
    }

    if (!calc.title || typeof calc.title !== 'string' || calc.title.trim() === '') {
        errors.push('Calculator must have a non-empty "title" field (string)');
    }

    // Optional but typed fields
    if (calc.formula && typeof calc.formula !== 'string') {
        errors.push('"formula" must be a string');
    }

    if (calc.mainCategory && typeof calc.mainCategory !== 'string') {
        errors.push('"mainCategory" must be a string');
    }

    if (calc.subCategory && typeof calc.subCategory !== 'string') {
        errors.push('"subCategory" must be a string');
    }

    if (calc.category && typeof calc.category !== 'string') {
        errors.push('"category" must be a string');
    }

    if (calc.informationContent && typeof calc.informationContent !== 'string') {
        errors.push('"informationContent" must be a string');
    }

    // Validate inputs
    if (!calc.inputs) {
        errors.push('Calculator must have an "inputs" array');
    } else if (!Array.isArray(calc.inputs)) {
        errors.push('"inputs" must be an array');
    } else {
        calc.inputs.forEach((input, idx) => {
            const inputErrors = validateCalculatorInput(input, `inputs[${idx}]`);
            errors.push(...inputErrors);
        });
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validates a calculator input
 * @param {Object} input - Input to validate
 * @param {string} path - Path for error messages
 * @returns {string[]} Array of error messages
 */
function validateCalculatorInput(input, path = 'input') {
    const errors = [];

    if (!input.id || typeof input.id !== 'string') {
        errors.push(`${path}: must have a valid "id" (string)`);
    }

    if (!input.label || typeof input.label !== 'string') {
        errors.push(`${path}: must have a "label" (string)`);
    }

    const validTypes = ['SELECT', 'RADIO', 'TEXT', 'NUMBER'];
    if (!input.type || !validTypes.includes(input.type.toUpperCase())) {
        errors.push(`${path}: "type" must be one of: ${validTypes.join(', ')}`);
    }

    if (['SELECT', 'RADIO'].includes(input.type?.toUpperCase())) {
        if (!input.options || !Array.isArray(input.options)) {
            errors.push(`${path}: must have an "options" array for type "${input.type}"`);
        } else {
            input.options.forEach((opt, idx) => {
                if (!opt.label || typeof opt.label !== 'string') {
                    errors.push(`${path}.options[${idx}]: must have a "label" (string)`);
                }
                if (opt.value === undefined) {
                    errors.push(`${path}.options[${idx}]: must have a "value"`);
                }
            });
        }
    }

    if (input.helperText && typeof input.helperText !== 'string') {
        errors.push(`${path}: "helperText" must be a string`);
    }

    return errors;
}

module.exports = {
    validateStagingModule,
    validateFeature,
    validateOption,
    validateLLMConfig,
    hasCircularReference,
    validateCalculatorModule
};
