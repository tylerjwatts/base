const path = require("path");
const glob = require("glob");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");
const { exec } = require("child_process");
const WatchFilesPlugin = require("webpack-watch-files-plugin").default;
const sharp = require("sharp");

const mode = process.env.NODE_ENV || "development";
const isProduction = mode === "production";

const config = {
  mode: mode,
  cache: {
    type: 'filesystem',
    buildDependencies: {
      config: [__filename],
    },
  },
  devtool: isProduction ? 'source-map' : 'eval-cheap-module-source-map',
  entry: () => {
    const blockScssFiles = glob.sync("./blocks/**/*.scss");
    const resourceScssFiles = glob.sync("./resources/scss/**/*.scss");
    const templatePartGlobalScssFiles = glob.sync(
      "./template-parts/globals/**/*.scss"
    );
    const partialScssFiles = glob.sync("./template-parts/partials/**/*.scss");
    const blockJsFiles = glob.sync("./blocks/**/*.js");
    const resourceJsFiles = glob.sync("./resources/js/**/*.js");
    const templatePartGlobalJsFiles = glob.sync(
      "./template-parts/globals/**/*.js"
    );
    const partialJsFiles = glob.sync("./template-parts/partials/**/*.js");
    const entries = {};

    // Process SCSS files from blocks
    blockScssFiles.forEach((scssFile) => {
      const entry = scssFile
        .replace(".scss", "")
        .replace("./blocks/", "assets/css/");
      entries[entry] = scssFile;
    });

    resourceScssFiles.forEach((scssFile) => {
      if (!/\/_/.test(scssFile)) {
        const entry = scssFile
          .replace(".scss", "")
          .replace("./resources/scss/", "assets/css/");
        entries[entry] = scssFile;
      }
    });

    // Process SCSS files from template-parts/globals
    templatePartGlobalScssFiles.forEach((scssFile) => {
      const entry = scssFile
        .replace(".scss", "")
        .replace("./template-parts/globals/", "assets/css/");
      entries[entry] = scssFile;
    });

    partialScssFiles.forEach((scssFile) => {
      const entry = scssFile
        .replace(".scss", "")
        .replace("./template-parts/partials/", "assets/css/");
      entries[entry] = scssFile;
    });

    // Process JS files from blocks
    blockJsFiles.forEach((jsFile) => {
      const entry = jsFile
        .replace(".js", "")
        .replace("./blocks/", "assets/js/");
      entries[entry] = jsFile;
    });

    resourceJsFiles.forEach((jsFile) => {
      if (!/\/_/.test(jsFile)) {
        const entry = jsFile
          .replace(".js", "")
          .replace("./resources/js/", "assets/js/");
        entries[entry] = jsFile;
      }
    });

    // Process JS files from template-parts/globals
    templatePartGlobalJsFiles.forEach((jsFile) => {
      const entry = jsFile
        .replace(".js", "")
        .replace("./template-parts/globals/", "assets/js/");
      entries[entry] = jsFile;
    });

    partialJsFiles.forEach((jsFile) => {
      const entry = jsFile
        .replace(".js", "")
        .replace("./template-parts/partials/", "assets/js/");
      entries[entry] = jsFile;
    });

    return entries;
  },
  output: {
    filename: "[name].js",
    path: path.resolve(__dirname, "dist"),
    environment: {
      arrowFunction: true,
      const: true,
      destructuring: true,
      forOf: true,
      dynamicImport: true,
      module: true
    }
  },
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: "thread-loader",
            options: {
              workers: require("os").cpus().length - 1,
            },
          },
          {
            loader: "css-loader",
            options: {
              url: false, // This option will prevent URL resolving
            },
          },
          "postcss-loader", // Added for PostCSS
          "sass-loader",
        ],
      },
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: [
          {
            loader: "thread-loader",
            options: {
              workers: require("os").cpus().length - 1,
            },
          },
          {
            loader: "babel-loader"
          },
        ],
      },
    ],
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: "[name].css",
    }),
    new CopyPlugin({
      patterns: [
        // Copy all images as they are
        { from: "resources/images", to: "assets/images" },
        // Convert jpg and png images to webp and output in the same location
        {
          from: "**/*.{jpg,png}",
          context: "resources/images",
          to: "assets/images/[path][name].webp",
          transform: async (content, absoluteFilename) => {
            return await sharp(content).toFormat("webp").toBuffer();
          },
        },
      ],
    }),
    new WatchFilesPlugin({
      files: [
        "./blocks/**/*",
        "./resources/scss/**/*",
        "./template-parts/globals/**/*",
        "./template-parts/partials/**/*",
      ],
    }),
  ],
  optimization: {
    emitOnErrors: true,
    minimize: isProduction,
    minimizer: [
      new TerserPlugin({
        parallel: true,
      }),
      new CssMinimizerPlugin()
    ],
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\/]node_modules[\/]/,
          name: 'vendors',
          chunks: 'all',
        },
        common: {
          name: 'common',
          minChunks: 2,
          chunks: 'all',
          enforce: true,
        },
      },
    },
  },
  externals: {
    jquery: "jQuery",
  },
};

// Plugins for additional functionalities
class AfterEmitPlugin {
  apply(compiler) {
    compiler.hooks.afterEmit.tapAsync(
      "AfterEmitPlugin",
      (compilation, callback) => {
        exec("node helpers/generate-acf-blocks.js", (err, stdout, stderr) => {
          if (stdout) process.stdout.write(stdout);
          if (stderr) process.stderr.write(stderr);
          callback();
        });
      }
    );
  }
}

class RemoveEmptyJSFiles {
  apply(compiler) {
    compiler.hooks.emit.tapAsync(
      "RemoveEmptyJSFiles",
      (compilation, callback) => {
        Object.keys(compilation.assets).forEach((assetName) => {
          if (/\.js$/.test(assetName) && /^assets\/css\//.test(assetName)) {
            delete compilation.assets[assetName];
          }
        });
        callback();
      }
    );
  }
}

// Adding custom plugins to the configuration
config.plugins.push(new RemoveEmptyJSFiles());
config.plugins.push(new AfterEmitPlugin());

module.exports = config;
