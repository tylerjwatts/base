const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "..", "blocks");
const distDir = path.join(__dirname, "..", "dist");
const acfBlocksFile = path.join(__dirname, "..", "inc", "acf-blocks.php");
const acfFieldsDir = path.join(__dirname, "..", "inc", "acf-fields");

// Ensure the acf-fields directory exists
if (!fs.existsSync(acfFieldsDir)) {
  fs.mkdirSync(acfFieldsDir, { recursive: true });
}

let acfBlocksCode = `<?php

if (function_exists('acf_register_block_type')) {
`;

// Function to capitalize words
const capitalizeWords = (str) => {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// Function to generate consistent field keys
const generateConsistentKey = (blockName, fieldName) => {
  return `field_${blockName}_${fieldName}`; // Consistent key based on block and field names
};

// Function to convert JSON to PHP array syntax
const jsonToPhpArray = (obj) => {
  if (Array.isArray(obj)) {
    return "array(" + obj.map(jsonToPhpArray).join(", ") + ")";
  } else if (typeof obj === "object") {
    return (
      "array(" +
      Object.keys(obj)
        .map((key) => `'${key}' => ${jsonToPhpArray(obj[key])}`)
        .join(", ") +
      ")"
    );
  } else if (typeof obj === "string") {
    return `'${obj}'`;
  } else {
    return obj;
  }
};

// Function to process fields recursively with consistent keys
const processFields = (fields, blockName) => {
  return fields.map((field) => {
    const fieldKey = generateConsistentKey(blockName, field.name);

    let processedField = {
      key: fieldKey,
      label: field.label || field.name,
      name: field.name,
      type: field.type || "text",
    };

    // Include additional settings if provided
    const additionalSettings = [
      "instructions",
      "required",
      "conditional_logic",
      "wrapper",
      "default_value",
      "placeholder",
      "maxlength",
      "rows",
      "choices",
      "layout",
      "button_label",
      "min",
      "max",
      "return_format",
      "preview_size",
      "library",
    ];

    additionalSettings.forEach((setting) => {
      if (field[setting] !== undefined) {
        processedField[setting] = field[setting];
      }
    });

    // Handle sub_fields for repeater or group fields
    if (field.sub_fields && Array.isArray(field.sub_fields)) {
      processedField.sub_fields = processFields(
        field.sub_fields,
        `${blockName}_${field.name}`
      );
    }

    return processedField;
  });
};

const categories = fs.readdirSync(srcDir);

categories.forEach((category) => {
  const blocksDir = path.join(srcDir, category);
  const blocks = fs
    .readdirSync(blocksDir)
    .filter((block) => fs.statSync(path.join(blocksDir, block)).isDirectory());

  blocks.forEach((block) => {
    const blockName = block;
    const blockTemplatePath = path.join(blocksDir, block, `${blockName}.php`);
    const phpFilePath = `/blocks/${category}/${blockName}/${blockName}.php`;

    console.log(`Processing block: ${blockName}`);

    // Paths to CSS and JS files in the dist directory
    const cssFilePath = path.join(
      distDir,
      "assets",
      "css",
      category,
      blockName,
      `${blockName}.css`
    );
    const jsFilePath = path.join(
      distDir,
      "assets",
      "js",
      category,
      blockName,
      `${blockName}.js`
    );

    // URLs for enqueueing
    const cssFileUrl = `/dist/assets/css/${category}/${blockName}/${blockName}.css`;
    const jsFileUrl = `/dist/assets/js/${category}/${blockName}/${blockName}.js`;

    // Check if CSS and JS files exist
    const hasCss = fs.existsSync(cssFilePath);
    const hasJs = fs.existsSync(jsFilePath);

    // Prepare enqueue parameters
    let enqueueStyleLine = "";
    let enqueueScriptLine = "";

    if (hasCss) {
      enqueueStyleLine = `
        'enqueue_style'    => get_template_directory_uri() . '${cssFileUrl}',`;
    }

    if (hasJs) {
      enqueueScriptLine = `
        'enqueue_script'   => get_template_directory_uri() . '${jsFileUrl}',`;
    }

    // Read the block PHP template
    if (fs.existsSync(blockTemplatePath)) {
      const fileContent = fs.readFileSync(blockTemplatePath, "utf8");

      // Extract the ACF FIELDS comment block
      const match = fileContent.match(/\/\*\s*ACF FIELDS:\s*([\s\S]*?)\*\//);

      if (match) {
        console.log(`ACF fields found in block: ${blockName}`);
        const jsonContent = match[1].trim();

        try {
          const parsedContent = JSON.parse(jsonContent);
          const fields = parsedContent.fields;

          if (fields && Array.isArray(fields)) {
            const processedFields = processFields(fields, blockName);

            // Generate the field group code
            const fieldGroup = {
              key: `group_${blockName}`,
              title: `${capitalizeWords(blockName)} Fields`,
              fields: processedFields,
              location: [
                [
                  {
                    param: "block",
                    operator: "==",
                    value: `acf/${blockName}`,
                  },
                ],
              ],
            };

            // Write the field group to a separate PHP file
            const fieldGroupFilePath = path.join(
              acfFieldsDir,
              `${blockName}-fields.php`
            );
            const fieldGroupPHP = `<?php

if (function_exists('acf_add_local_field_group')) {
    acf_add_local_field_group(${jsonToPhpArray(fieldGroup)});
}
`;
            fs.writeFileSync(fieldGroupFilePath, fieldGroupPHP);
            console.log(`ACF fields generated for block: ${blockName}`);
          }
        } catch (e) {
          console.error(`Error parsing ACF fields for block ${blockName}:`, e);
        }
      } else {
        console.log(`No ACF fields found in block: ${blockName}`);
      }
    } else {
      console.log(`Block template not found: ${blockTemplatePath}`);
    }

    // Generate the block registration code
    acfBlocksCode += `
    // Register ${blockName}
    acf_register_block_type(array(
        'name'              => '${blockName}',
        'title'             => __('${capitalizeWords(blockName)}'),
        'description'       => __('A custom ${capitalizeWords(
          blockName
        )} block.'),
        'render_callback'   => function(\$block, \$content = '', \$is_preview = false) {
            include(get_theme_file_path('${phpFilePath}'));
        },${enqueueStyleLine}${enqueueScriptLine}
        'category'          => '${category}',
        'icon'              => 'admin-generic',
        'keywords'          => array('${blockName}'),
    ));

    // Include field group for ${blockName}
    $blockFile = get_template_directory() . '/inc/acf-fields/' . '${blockName}-fields.php';

    if (file_exists($blockFile)) {
        include_once $blockFile;
    }
    `;
  });
});

acfBlocksCode += `
}
`;

fs.writeFileSync(acfBlocksFile, acfBlocksCode);
console.log("ACF block registration file generated.");
