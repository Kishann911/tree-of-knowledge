#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/constants.js"(exports2, module2) {
    "use strict";
    var SEMVER_SPEC_VERSION = "2.0.0";
    var MAX_LENGTH2 = 256;
    var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
    9007199254740991;
    var MAX_SAFE_COMPONENT_LENGTH = 16;
    var MAX_SAFE_BUILD_LENGTH = MAX_LENGTH2 - 6;
    var WHITESPACE_CHARACTERS = [
      "	",
      "\n",
      "\v",
      "\f",
      "\r",
      " ",
      "\xA0",
      "\u1680",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u2028",
      "\u2029",
      "\u202F",
      "\u205F",
      "\u3000",
      "\uFEFF"
    ];
    var RELEASE_TYPES = [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ];
    module2.exports = {
      MAX_LENGTH: MAX_LENGTH2,
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_SAFE_INTEGER,
      WHITESPACE_CHARACTERS,
      RELEASE_TYPES,
      SEMVER_SPEC_VERSION,
      FLAG_INCLUDE_PRERELEASE: 1,
      FLAG_LOOSE: 2
    };
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/debug.js
var require_debug = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/debug.js"(exports2, module2) {
    "use strict";
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args2) => console.error("SEMVER", ...args2) : () => {
    };
    module2.exports = debug;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/re.js
var require_re = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/re.js"(exports2, module2) {
    "use strict";
    var {
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_LENGTH: MAX_LENGTH2
    } = require_constants();
    var debug = require_debug();
    exports2 = module2.exports = {};
    var re = exports2.re = [];
    var safeRe = exports2.safeRe = [];
    var src = exports2.src = [];
    var safeSrc = exports2.safeSrc = [];
    var t = exports2.t = {};
    var R = 0;
    var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
    var safeRegexReplacements = [
      ["\\s", 1],
      ["\\d", MAX_LENGTH2],
      [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
    ];
    var makeSafeRegex = (value) => {
      for (const [token, max] of safeRegexReplacements) {
        value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
      }
      return value;
    };
    var createToken = (name, value, isGlobal) => {
      const safe = makeSafeRegex(value);
      const index = R++;
      debug(name, index, value);
      t[name] = index;
      src[index] = value;
      safeSrc[index] = safe;
      re[index] = new RegExp(value, isGlobal ? "g" : void 0);
      safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
    };
    createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
    createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
    createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
    createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
    createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
    createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
    createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
    createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
    createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
    createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
    createToken("FULL", `^${src[t.FULLPLAIN]}$`);
    createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
    createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
    createToken("GTLT", "((?:<|>)?=?)");
    createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
    createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
    createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
    createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COERCEPLAIN", `${"(^|[^\\d])(\\d{1,"}${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
    createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
    createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
    createToken("COERCERTL", src[t.COERCE], true);
    createToken("COERCERTLFULL", src[t.COERCEFULL], true);
    createToken("LONETILDE", "(?:~>?)");
    createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
    exports2.tildeTrimReplace = "$1~";
    createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
    createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("LONECARET", "(?:\\^)");
    createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
    exports2.caretTrimReplace = "$1^";
    createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
    createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
    createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
    createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
    exports2.comparatorTrimReplace = "$1$2$3";
    createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
    createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
    createToken("STAR", "(<|>)?=?\\s*\\*");
    createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
    createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/parse-options.js
var require_parse_options = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/parse-options.js"(exports2, module2) {
    "use strict";
    var looseOption = Object.freeze({ loose: true });
    var emptyOpts = Object.freeze({});
    var parseOptions = (options) => {
      if (!options) {
        return emptyOpts;
      }
      if (typeof options !== "object") {
        return looseOption;
      }
      return options;
    };
    module2.exports = parseOptions;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/identifiers.js
var require_identifiers = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/identifiers.js"(exports2, module2) {
    "use strict";
    var numeric = /^[0-9]+$/;
    var compareIdentifiers = (a, b) => {
      if (typeof a === "number" && typeof b === "number") {
        return a === b ? 0 : a < b ? -1 : 1;
      }
      const anum = numeric.test(a);
      const bnum = numeric.test(b);
      if (anum && bnum) {
        a = +a;
        b = +b;
      }
      return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
    };
    var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
    module2.exports = {
      compareIdentifiers,
      rcompareIdentifiers
    };
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/semver.js
var require_semver = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/semver.js"(exports2, module2) {
    "use strict";
    var debug = require_debug();
    var { MAX_LENGTH: MAX_LENGTH2, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
          return false;
        }
      }
      return true;
    };
    var SemVer = class _SemVer {
      constructor(version, options) {
        options = parseOptions(options);
        if (version instanceof _SemVer) {
          if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) {
            return version;
          } else {
            version = version.version;
          }
        } else if (typeof version !== "string") {
          throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
        }
        if (version.length > MAX_LENGTH2) {
          throw new TypeError(
            `version is longer than ${MAX_LENGTH2} characters`
          );
        }
        debug("SemVer", version, options);
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
        if (!m) {
          throw new TypeError(`Invalid Version: ${version}`);
        }
        this.raw = version;
        this.major = +m[1];
        this.minor = +m[2];
        this.patch = +m[3];
        if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
          throw new TypeError("Invalid major version");
        }
        if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
          throw new TypeError("Invalid minor version");
        }
        if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
          throw new TypeError("Invalid patch version");
        }
        if (!m[4]) {
          this.prerelease = [];
        } else {
          this.prerelease = m[4].split(".").map((id) => {
            if (/^[0-9]+$/.test(id)) {
              const num = +id;
              if (num >= 0 && num < MAX_SAFE_INTEGER) {
                return num;
              }
            }
            return id;
          });
        }
        this.build = m[5] ? m[5].split(".") : [];
        this.format();
      }
      format() {
        this.version = `${this.major}.${this.minor}.${this.patch}`;
        if (this.prerelease.length) {
          this.version += `-${this.prerelease.join(".")}`;
        }
        return this.version;
      }
      toString() {
        return this.version;
      }
      compare(other) {
        debug("SemVer.compare", this.version, this.options, other);
        if (!(other instanceof _SemVer)) {
          if (typeof other === "string" && other === this.version) {
            return 0;
          }
          other = new _SemVer(other, this.options);
        }
        if (other.version === this.version) {
          return 0;
        }
        return this.compareMain(other) || this.comparePre(other);
      }
      compareMain(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.major < other.major) {
          return -1;
        }
        if (this.major > other.major) {
          return 1;
        }
        if (this.minor < other.minor) {
          return -1;
        }
        if (this.minor > other.minor) {
          return 1;
        }
        if (this.patch < other.patch) {
          return -1;
        }
        if (this.patch > other.patch) {
          return 1;
        }
        return 0;
      }
      comparePre(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.prerelease.length && !other.prerelease.length) {
          return -1;
        } else if (!this.prerelease.length && other.prerelease.length) {
          return 1;
        } else if (!this.prerelease.length && !other.prerelease.length) {
          return 0;
        }
        let i = 0;
        do {
          const a = this.prerelease[i];
          const b = other.prerelease[i];
          debug("prerelease compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      compareBuild(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        let i = 0;
        do {
          const a = this.build[i];
          const b = other.build[i];
          debug("build compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      // preminor will bump the version up to the next minor release, and immediately
      // down to pre-release. premajor and prepatch work the same way.
      inc(release, identifier, identifierBase) {
        if (release.startsWith("pre")) {
          if (!identifier && identifierBase === false) {
            throw new Error("invalid increment argument: identifier is empty");
          }
          if (identifier) {
            const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
            if (!match || match[1] !== identifier) {
              throw new Error(`invalid identifier: ${identifier}`);
            }
          }
        }
        switch (release) {
          case "premajor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor = 0;
            this.major++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "preminor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "prepatch":
            this.prerelease.length = 0;
            this.inc("patch", identifier, identifierBase);
            this.inc("pre", identifier, identifierBase);
            break;
          // If the input is a non-prerelease version, this acts the same as
          // prepatch.
          case "prerelease":
            if (this.prerelease.length === 0) {
              this.inc("patch", identifier, identifierBase);
            }
            this.inc("pre", identifier, identifierBase);
            break;
          case "release":
            if (this.prerelease.length === 0) {
              throw new Error(`version ${this.raw} is not a prerelease`);
            }
            this.prerelease.length = 0;
            break;
          case "major":
            if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
              this.major++;
            }
            this.minor = 0;
            this.patch = 0;
            this.prerelease = [];
            break;
          case "minor":
            if (this.patch !== 0 || this.prerelease.length === 0) {
              this.minor++;
            }
            this.patch = 0;
            this.prerelease = [];
            break;
          case "patch":
            if (this.prerelease.length === 0) {
              this.patch++;
            }
            this.prerelease = [];
            break;
          // This probably shouldn't be used publicly.
          // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
          case "pre": {
            const base = Number(identifierBase) ? 1 : 0;
            if (this.prerelease.length === 0) {
              this.prerelease = [base];
            } else {
              let i = this.prerelease.length;
              while (--i >= 0) {
                if (typeof this.prerelease[i] === "number") {
                  this.prerelease[i]++;
                  i = -2;
                }
              }
              if (i === -1) {
                if (identifier === this.prerelease.join(".") && identifierBase === false) {
                  throw new Error("invalid increment argument: identifier already exists");
                }
                this.prerelease.push(base);
              }
            }
            if (identifier) {
              let prerelease = [identifier, base];
              if (identifierBase === false) {
                prerelease = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease;
                }
              } else {
                this.prerelease = prerelease;
              }
            }
            break;
          }
          default:
            throw new Error(`invalid increment argument: ${release}`);
        }
        this.raw = this.format();
        if (this.build.length) {
          this.raw += `+${this.build.join(".")}`;
        }
        return this;
      }
    };
    module2.exports = SemVer;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/parse.js
var require_parse = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/parse.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var parse2 = (version, options, throwErrors = false) => {
      if (version instanceof SemVer) {
        return version;
      }
      try {
        return new SemVer(version, options);
      } catch (er) {
        if (!throwErrors) {
          return null;
        }
        throw er;
      }
    };
    module2.exports = parse2;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/valid.js
var require_valid = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/valid.js"(exports2, module2) {
    "use strict";
    var parse2 = require_parse();
    var valid = (version, options) => {
      const v = parse2(version, options);
      return v ? v.version : null;
    };
    module2.exports = valid;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/clean.js"(exports2, module2) {
    "use strict";
    var parse2 = require_parse();
    var clean = (version, options) => {
      const s = parse2(version.trim().replace(/^[=v]+/, ""), options);
      return s ? s.version : null;
    };
    module2.exports = clean;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/inc.js
var require_inc = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/inc.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var inc = (version, release, options, identifier, identifierBase) => {
      if (typeof options === "string") {
        identifierBase = identifier;
        identifier = options;
        options = void 0;
      }
      try {
        return new SemVer(
          version instanceof SemVer ? version.version : version,
          options
        ).inc(release, identifier, identifierBase).version;
      } catch (er) {
        return null;
      }
    };
    module2.exports = inc;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/diff.js
var require_diff = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/diff.js"(exports2, module2) {
    "use strict";
    var parse2 = require_parse();
    var diff = (version1, version2) => {
      const v1 = parse2(version1, null, true);
      const v2 = parse2(version2, null, true);
      const comparison = v1.compare(v2);
      if (comparison === 0) {
        return null;
      }
      const v1Higher = comparison > 0;
      const highVersion = v1Higher ? v1 : v2;
      const lowVersion = v1Higher ? v2 : v1;
      const highHasPre = !!highVersion.prerelease.length;
      const lowHasPre = !!lowVersion.prerelease.length;
      if (lowHasPre && !highHasPre) {
        if (!lowVersion.patch && !lowVersion.minor) {
          return "major";
        }
        if (lowVersion.compareMain(highVersion) === 0) {
          if (lowVersion.minor && !lowVersion.patch) {
            return "minor";
          }
          return "patch";
        }
      }
      const prefix = highHasPre ? "pre" : "";
      if (v1.major !== v2.major) {
        return prefix + "major";
      }
      if (v1.minor !== v2.minor) {
        return prefix + "minor";
      }
      if (v1.patch !== v2.patch) {
        return prefix + "patch";
      }
      return "prerelease";
    };
    module2.exports = diff;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/major.js
var require_major = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/major.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module2.exports = major;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/minor.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module2.exports = minor;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/patch.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module2.exports = patch;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/prerelease.js"(exports2, module2) {
    "use strict";
    var parse2 = require_parse();
    var prerelease = (version, options) => {
      const parsed = parse2(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module2.exports = prerelease;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module2.exports = compare;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rcompare.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var rcompare = (a, b, loose) => compare(b, a, loose);
    module2.exports = rcompare;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-loose.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var compareLoose = (a, b) => compare(a, b, true);
    module2.exports = compareLoose;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/compare-build.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var compareBuild = (a, b, loose) => {
      const versionA = new SemVer(a, loose);
      const versionB = new SemVer(b, loose);
      return versionA.compare(versionB) || versionA.compareBuild(versionB);
    };
    module2.exports = compareBuild;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/sort.js
var require_sort = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/sort.js"(exports2, module2) {
    "use strict";
    var compareBuild = require_compare_build();
    var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
    module2.exports = sort;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/rsort.js"(exports2, module2) {
    "use strict";
    var compareBuild = require_compare_build();
    var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
    module2.exports = rsort;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gt.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var gt = (a, b, loose) => compare(a, b, loose) > 0;
    module2.exports = gt;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lt.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var lt = (a, b, loose) => compare(a, b, loose) < 0;
    module2.exports = lt;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/eq.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var eq = (a, b, loose) => compare(a, b, loose) === 0;
    module2.exports = eq;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/neq.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var neq = (a, b, loose) => compare(a, b, loose) !== 0;
    module2.exports = neq;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/gte.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var gte = (a, b, loose) => compare(a, b, loose) >= 0;
    module2.exports = gte;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/lte.js"(exports2, module2) {
    "use strict";
    var compare = require_compare();
    var lte = (a, b, loose) => compare(a, b, loose) <= 0;
    module2.exports = lte;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/cmp.js"(exports2, module2) {
    "use strict";
    var eq = require_eq();
    var neq = require_neq();
    var gt = require_gt();
    var gte = require_gte();
    var lt = require_lt();
    var lte = require_lte();
    var cmp = (a, op, b, loose) => {
      switch (op) {
        case "===":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a === b;
        case "!==":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a !== b;
        case "":
        case "=":
        case "==":
          return eq(a, b, loose);
        case "!=":
          return neq(a, b, loose);
        case ">":
          return gt(a, b, loose);
        case ">=":
          return gte(a, b, loose);
        case "<":
          return lt(a, b, loose);
        case "<=":
          return lte(a, b, loose);
        default:
          throw new TypeError(`Invalid operator: ${op}`);
      }
    };
    module2.exports = cmp;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/coerce.js
var require_coerce = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/coerce.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var parse2 = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce2 = (version, options) => {
      if (version instanceof SemVer) {
        return version;
      }
      if (typeof version === "number") {
        version = String(version);
      }
      if (typeof version !== "string") {
        return null;
      }
      options = options || {};
      let match = null;
      if (!options.rtl) {
        match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
      } else {
        const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
        let next;
        while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
          if (!match || next.index + next[0].length !== match.index + match[0].length) {
            match = next;
          }
          coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
        }
        coerceRtlRegex.lastIndex = -1;
      }
      if (match === null) {
        return null;
      }
      const major = match[2];
      const minor = match[3] || "0";
      const patch = match[4] || "0";
      const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse2(`${major}.${minor}.${patch}${prerelease}${build}`, options);
    };
    module2.exports = coerce2;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/truncate.js"(exports2, module2) {
    "use strict";
    var parse2 = require_parse();
    var constants = require_constants();
    var SemVer = require_semver();
    var truncate = (version, truncation, options) => {
      if (!constants.RELEASE_TYPES.includes(truncation)) {
        return null;
      }
      const clonedVersion = cloneInputVersion(version, options);
      return clonedVersion && doTruncation(clonedVersion, truncation);
    };
    var cloneInputVersion = (version, options) => {
      const versionStringToParse = version instanceof SemVer ? version.version : version;
      return parse2(versionStringToParse, options);
    };
    var doTruncation = (version, truncation) => {
      if (isPrerelease(truncation)) {
        return version.version;
      }
      version.prerelease = [];
      switch (truncation) {
        case "major":
          version.minor = 0;
          version.patch = 0;
          break;
        case "minor":
          version.patch = 0;
          break;
      }
      return version.format();
    };
    var isPrerelease = (type) => {
      return type.startsWith("pre");
    };
    module2.exports = truncate;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/lrucache.js
var require_lrucache = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/lrucache.js"(exports2, module2) {
    "use strict";
    var LRUCache = class {
      constructor() {
        this.max = 1e3;
        this.map = /* @__PURE__ */ new Map();
      }
      get(key) {
        const value = this.map.get(key);
        if (value === void 0) {
          return void 0;
        } else {
          this.map.delete(key);
          this.map.set(key, value);
          return value;
        }
      }
      delete(key) {
        return this.map.delete(key);
      }
      set(key, value) {
        const deleted = this.delete(key);
        if (!deleted && value !== void 0) {
          if (this.map.size >= this.max) {
            const firstKey = this.map.keys().next().value;
            this.delete(firstKey);
          }
          this.map.set(key, value);
        }
        return this;
      }
    };
    module2.exports = LRUCache;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js
var require_trim_comparator_whitespace = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/internal/trim-comparator-whitespace.js"(exports2, module2) {
    "use strict";
    var {
      MAX_LENGTH: MAX_LENGTH2,
      MAX_SAFE_BUILD_LENGTH,
      WHITESPACE_CHARACTERS
    } = require_constants();
    var whitespace = new Uint8Array(65536);
    for (const char of WHITESPACE_CHARACTERS) {
      whitespace[char.charCodeAt(0)] = 1;
    }
    var isWhitespace = (char) => char !== void 0 && whitespace[char.charCodeAt(0)] === 1;
    var isVersionPrefix = (char) => char === "v" || char === "=" || isWhitespace(char);
    var isDigit = (char) => char !== void 0 && char >= "0" && char <= "9";
    var isLetter = (char) => char !== void 0 && (char >= "a" && char <= "z" || char >= "A" && char <= "Z");
    var isIdentifierCharacter = (char) => isDigit(char) || isLetter(char) || char === "-";
    var isVersionStart = (char) => isDigit(char) || char === "x" || char === "X" || char === "*";
    var findDigitsEndIndex = (range, start, limit, digitRuns) => {
      if (!isDigit(range[start])) {
        return start;
      }
      if (start >= digitRuns.start && start < digitRuns.end) {
        return Math.min(start + limit, digitRuns.end);
      }
      if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) {
        return Math.min(start + limit, digitRuns.previousEnd);
      }
      let end = start + 1;
      while (isDigit(range[end])) {
        end++;
      }
      digitRuns.previousStart = digitRuns.start;
      digitRuns.previousEnd = digitRuns.end;
      digitRuns.start = start;
      digitRuns.end = end;
      return Math.min(start + limit, end);
    };
    var findVersionNumberEndIndex = (range, start, loose, digitRuns) => {
      if (!loose && range[start] === "0") {
        return start + 1;
      }
      return findDigitsEndIndex(range, start, loose ? MAX_LENGTH2 : MAX_LENGTH2 + 1, digitRuns);
    };
    var findPrereleaseIdentifierEndIndex = (range, start, loose, digitRuns) => {
      const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH2, digitRuns);
      if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
        let end = digitsEnd + 1;
        const limit = end + MAX_SAFE_BUILD_LENGTH;
        while (end < limit && isIdentifierCharacter(range[end])) {
          end++;
        }
        return end;
      }
      return findVersionNumberEndIndex(range, start, loose, digitRuns);
    };
    var findPrereleaseEndIndex = (range, start, loose, digitRuns) => {
      const hyphen = range[start] === "-";
      if (!loose && !hyphen) {
        return start;
      }
      const identifierStart = start + (hyphen ? 1 : 0);
      let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
      if (end === identifierStart) {
        if (!loose || !hyphen) {
          return start;
        }
        end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
      }
      while (range[end] === ".") {
        const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findBuildIdentifierEndIndex = (range, start) => {
      let end = start;
      while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) {
        end++;
      }
      return end;
    };
    var findBuildEndIndex = (range, start) => {
      if (range[start] !== "+") {
        return start;
      }
      let end = findBuildIdentifierEndIndex(range, start + 1);
      if (end === start + 1) {
        return start;
      }
      while (range[end] === ".") {
        const next = findBuildIdentifierEndIndex(range, end + 1);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findLooseFullVersionEndIndex = (range, start, digitRuns) => {
      let end = start;
      for (let component = 0; component < 3; component++) {
        const next = findVersionNumberEndIndex(range, end, true, digitRuns);
        if (next === end) {
          return start;
        }
        end = next;
        if (component < 2) {
          if (range[end] !== ".") {
            return start;
          }
          end++;
        }
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findPartialVersionComponentEndIndex = (range, start, digitRuns) => {
      if (isDigit(range[start])) {
        return findVersionNumberEndIndex(range, start, false, digitRuns);
      }
      return isVersionStart(range[start]) ? start + 1 : start;
    };
    var findPartialVersionEndIndex = (range, start, digitRuns) => {
      let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
      for (let component = 0; component < 2; component++) {
        if (range[end] !== ".") {
          return end;
        }
        const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
        if (next === end + 1) {
          return end;
        }
        end = next;
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findVersionEndIndex = (range, start, digitRuns) => {
      const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
      return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
    };
    var findRemovableWhitespaceIndex = (range, matchStart) => {
      let position = matchStart;
      if (isWhitespace(range[position])) {
        position++;
      }
      if (range[position] === "<" || range[position] === ">") {
        position++;
      }
      if (range[position] === "=") {
        position++;
      }
      return isWhitespace(range[position]) ? position : -1;
    };
    var trimComparatorWhitespace = (range) => {
      let result = "";
      let copyFrom = 0;
      let cursor = 0;
      const digitRuns = { start: -1, end: -1, previousStart: -1, previousEnd: -1 };
      while (cursor < range.length) {
        const matchStart = cursor;
        if (range[cursor] === "<" || range[cursor] === ">") {
          cursor++;
        } else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
          cursor++;
          continue;
        }
        while (cursor < range.length && isVersionPrefix(range[cursor])) {
          cursor++;
        }
        if (!isVersionStart(range[cursor])) {
          continue;
        }
        const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
        if (whitespacePosition !== -1) {
          result += range.slice(copyFrom, whitespacePosition);
          copyFrom = whitespacePosition + 1;
        }
        cursor = findVersionEndIndex(range, cursor, digitRuns);
      }
      return result + range.slice(copyFrom);
    };
    module2.exports = trimComparatorWhitespace;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/range.js
var require_range = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/range.js"(exports2, module2) {
    "use strict";
    var SPACE_CHARACTERS = /\s+/g;
    var Range = class _Range {
      constructor(range, options) {
        options = parseOptions(options);
        if (range instanceof _Range) {
          if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) {
            return range;
          } else {
            return new _Range(range.raw, options);
          }
        }
        if (range instanceof Comparator) {
          this.raw = range.value;
          this.set = [[range]];
          this.formatted = void 0;
          return this;
        }
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
        this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
        if (!this.set.length) {
          throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
        }
        if (this.set.length > 1) {
          const first = this.set[0];
          this.set = this.set.filter((c) => !isNullSet(c[0]));
          if (this.set.length === 0) {
            this.set = [first];
          } else if (this.set.length > 1) {
            for (const c of this.set) {
              if (c.length === 1 && isAny(c[0])) {
                this.set = [c];
                break;
              }
            }
          }
        }
        this.formatted = void 0;
      }
      get range() {
        if (this.formatted === void 0) {
          this.formatted = "";
          for (let i = 0; i < this.set.length; i++) {
            if (i > 0) {
              this.formatted += "||";
            }
            const comps = this.set[i];
            for (let k = 0; k < comps.length; k++) {
              if (k > 0) {
                this.formatted += " ";
              }
              this.formatted += comps[k].toString().trim();
            }
          }
        }
        return this.formatted;
      }
      format() {
        return this.range;
      }
      toString() {
        return this.range;
      }
      parseRange(range) {
        range = range.replace(BUILDSTRIPRE, "");
        const memoOpts = (this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE);
        const memoKey = memoOpts + ":" + range;
        const cached = cache.get(memoKey);
        if (cached) {
          return cached;
        }
        const loose = this.options.loose;
        const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
        range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
        debug("hyphen replace", range);
        range = trimComparatorWhitespace(range);
        debug("comparator trim", range);
        range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
        debug("tilde trim", range);
        range = range.replace(re[t.CARETTRIM], caretTrimReplace);
        debug("caret trim", range);
        let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
        if (loose) {
          rangeList = rangeList.filter((comp) => {
            debug("loose invalid filter", comp, this.options);
            return !!comp.match(re[t.COMPARATORLOOSE]);
          });
        }
        debug("range list", rangeList);
        const rangeMap = /* @__PURE__ */ new Map();
        const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
        for (const comp of comparators) {
          if (isNullSet(comp)) {
            return [comp];
          }
          rangeMap.set(comp.value, comp);
        }
        if (rangeMap.size > 1 && rangeMap.has("")) {
          rangeMap.delete("");
        }
        const result = [...rangeMap.values()];
        cache.set(memoKey, result);
        return result;
      }
      intersects(range, options) {
        if (!(range instanceof _Range)) {
          throw new TypeError("a Range is required");
        }
        return this.set.some((thisComparators) => {
          return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
            return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            });
          });
        });
      }
      // if ANY of the sets match ALL of its comparators, then pass
      test(version) {
        if (!version) {
          return false;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        for (let i = 0; i < this.set.length; i++) {
          if (testSet(this.set[i], version, this.options)) {
            return true;
          }
        }
        return false;
      }
    };
    module2.exports = Range;
    var LRU = require_lrucache();
    var cache = new LRU();
    var parseOptions = require_parse_options();
    var Comparator = require_comparator();
    var debug = require_debug();
    var SemVer = require_semver();
    var trimComparatorWhitespace = require_trim_comparator_whitespace();
    var {
      safeRe: re,
      src,
      t,
      tildeTrimReplace,
      caretTrimReplace
    } = require_re();
    var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
    var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
    var isNullSet = (c) => c.value === "<0.0.0-0";
    var isAny = (c) => c.value === "";
    var isSatisfiable = (comparators, options) => {
      let result = true;
      const remainingComparators = comparators.slice();
      let testComparator = remainingComparators.pop();
      while (result && remainingComparators.length) {
        result = remainingComparators.every((otherComparator) => {
          return testComparator.intersects(otherComparator, options);
        });
        testComparator = remainingComparators.pop();
      }
      return result;
    };
    var parseComparator = (comp, options) => {
      comp = comp.replace(re[t.BUILD], "");
      debug("comp", comp, options);
      comp = replaceCarets(comp, options);
      debug("caret", comp);
      comp = replaceTildes(comp, options);
      debug("tildes", comp);
      comp = replaceXRanges(comp, options);
      debug("xrange", comp);
      comp = replaceStars(comp, options);
      debug("stars", comp);
      return comp;
    };
    var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
    var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
    var replaceTildes = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
    };
    var replaceTilde = (comp, options) => {
      const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("tilde", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
        } else if (pr) {
          debug("replaceTilde pr", pr);
          ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
        } else {
          ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
        }
        debug("tilde return", ret);
        return ret;
      });
    };
    var replaceCarets = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
    };
    var replaceCaret = (comp, options) => {
      debug("caret", comp, options);
      const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("caret", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          if (M === "0") {
            ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
          } else {
            ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
          }
        } else if (pr) {
          debug("replaceCaret pr", pr);
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
          }
        } else {
          debug("no pr");
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
          }
        }
        debug("caret return", ret);
        return ret;
      });
    };
    var replaceXRanges = (comp, options) => {
      debug("replaceXRanges", comp, options);
      return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
    };
    var replaceXRange = (comp, options) => {
      comp = comp.trim();
      const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
      return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
        debug("xRange", comp, ret, gtlt, M, m, p, pr);
        if (invalidXRangeOrder(M, m, p)) {
          return comp;
        }
        const xM = isX(M);
        const xm = xM || isX(m);
        const xp = xm || isX(p);
        const anyX = xp;
        if (gtlt === "=" && anyX) {
          gtlt = "";
        }
        pr = options.includePrerelease ? "-0" : "";
        if (xM) {
          if (gtlt === ">" || gtlt === "<") {
            ret = "<0.0.0-0";
          } else {
            ret = "*";
          }
        } else if (gtlt && anyX) {
          if (xm) {
            m = 0;
          }
          p = 0;
          if (gtlt === ">") {
            gtlt = ">=";
            if (xm) {
              M = +M + 1;
              m = 0;
              p = 0;
            } else {
              m = +m + 1;
              p = 0;
            }
          } else if (gtlt === "<=") {
            gtlt = "<";
            if (xm) {
              M = +M + 1;
            } else {
              m = +m + 1;
            }
          }
          if (gtlt === "<") {
            pr = "-0";
          }
          ret = `${gtlt + M}.${m}.${p}${pr}`;
        } else if (xm) {
          ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
        } else if (xp) {
          ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
        }
        debug("xRange return", ret);
        return ret;
      });
    };
    var replaceStars = (comp, options) => {
      debug("replaceStars", comp, options);
      return comp.trim().replace(re[t.STAR], "");
    };
    var replaceGTE0 = (comp, options) => {
      debug("replaceGTE0", comp, options);
      return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
    };
    var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
      if (isX(fM)) {
        from = "";
      } else if (isX(fm)) {
        from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
      } else if (isX(fp)) {
        from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
      } else if (fpr) {
        from = `>=${from}`;
      } else {
        from = `>=${from}${incPr ? "-0" : ""}`;
      }
      if (isX(tM)) {
        to = "";
      } else if (isX(tm)) {
        to = `<${+tM + 1}.0.0-0`;
      } else if (isX(tp)) {
        to = `<${tM}.${+tm + 1}.0-0`;
      } else if (tpr) {
        to = `<=${tM}.${tm}.${tp}-${tpr}`;
      } else if (incPr) {
        to = `<${tM}.${tm}.${+tp + 1}-0`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    };
    var testSet = (set, version, options) => {
      for (let i = 0; i < set.length; i++) {
        if (!set[i].test(version)) {
          return false;
        }
      }
      if (version.prerelease.length && !options.includePrerelease) {
        for (let i = 0; i < set.length; i++) {
          debug(set[i].semver);
          if (set[i].semver === Comparator.ANY) {
            continue;
          }
          if (set[i].semver.prerelease.length > 0) {
            const allowed = set[i].semver;
            if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
              return true;
            }
          }
        }
        return false;
      }
      return true;
    };
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/comparator.js
var require_comparator = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/classes/comparator.js"(exports2, module2) {
    "use strict";
    var ANY = /* @__PURE__ */ Symbol("SemVer ANY");
    var Comparator = class _Comparator {
      static get ANY() {
        return ANY;
      }
      constructor(comp, options) {
        options = parseOptions(options);
        if (comp instanceof _Comparator) {
          if (comp.loose === !!options.loose) {
            return comp;
          } else {
            comp = comp.value;
          }
        }
        comp = comp.trim().split(/\s+/).join(" ");
        debug("comparator", comp, options);
        this.options = options;
        this.loose = !!options.loose;
        this.parse(comp);
        if (this.semver === ANY) {
          this.value = "";
        } else {
          this.value = this.operator + this.semver.version;
        }
        debug("comp", this);
      }
      parse(comp) {
        const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
        const m = comp.match(r);
        if (!m) {
          throw new TypeError(`Invalid comparator: ${comp}`);
        }
        this.operator = m[1] !== void 0 ? m[1] : "";
        if (this.operator === "=") {
          this.operator = "";
        }
        if (!m[2]) {
          this.semver = ANY;
        } else {
          this.semver = new SemVer(m[2], this.options.loose);
        }
      }
      toString() {
        return this.value;
      }
      test(version) {
        debug("Comparator.test", version, this.options.loose);
        if (this.semver === ANY || version === ANY) {
          return true;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        return cmp(version, this.operator, this.semver, this.options);
      }
      intersects(comp, options) {
        if (!(comp instanceof _Comparator)) {
          throw new TypeError("a Comparator is required");
        }
        if (this.operator === "") {
          if (this.value === "") {
            return true;
          }
          return new Range(comp.value, options).test(this.value);
        } else if (comp.operator === "") {
          if (comp.value === "") {
            return true;
          }
          return new Range(this.value, options).test(comp.semver);
        }
        options = parseOptions(options);
        if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
          return false;
        }
        if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
          return false;
        }
        if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
          return true;
        }
        if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
          return true;
        }
        if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) {
          return true;
        }
        if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
          return true;
        }
        if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
          return true;
        }
        return false;
      }
    };
    module2.exports = Comparator;
    var parseOptions = require_parse_options();
    var { safeRe: re, t } = require_re();
    var cmp = require_cmp();
    var debug = require_debug();
    var SemVer = require_semver();
    var Range = require_range();
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/satisfies.js
var require_satisfies = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/functions/satisfies.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var satisfies = (version, range, options) => {
      try {
        range = new Range(range, options);
      } catch (er) {
        return false;
      }
      return range.test(version);
    };
    module2.exports = satisfies;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/to-comparators.js
var require_to_comparators = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/to-comparators.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module2.exports = toComparators;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/max-satisfying.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var maxSatisfying = (versions, range, options) => {
      let max = null;
      let maxSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!max || maxSV.compare(v) === -1) {
            max = v;
            maxSV = new SemVer(max, options);
          }
        }
      });
      return max;
    };
    module2.exports = maxSatisfying;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-satisfying.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var minSatisfying = (versions, range, options) => {
      let min = null;
      let minSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!min || minSV.compare(v) === 1) {
            min = v;
            minSV = new SemVer(min, options);
          }
        }
      });
      return min;
    };
    module2.exports = minSatisfying;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-version.js
var require_min_version = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/min-version.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var gt = require_gt();
    var minVersion = (range, loose) => {
      range = new Range(range, loose);
      let minver = new SemVer("0.0.0");
      if (range.test(minver)) {
        return minver;
      }
      minver = new SemVer("0.0.0-0");
      if (range.test(minver)) {
        return minver;
      }
      minver = null;
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let setMin = null;
        comparators.forEach((comparator) => {
          const compver = new SemVer(comparator.semver.version);
          switch (comparator.operator) {
            case ">":
              if (compver.prerelease.length === 0) {
                compver.patch++;
              } else {
                compver.prerelease.push(0);
              }
              compver.raw = compver.format();
            /* fallthrough */
            case "":
            case ">=":
              if (!setMin || gt(compver, setMin)) {
                setMin = compver;
              }
              break;
            case "<":
            case "<=":
              break;
            /* istanbul ignore next */
            default:
              throw new Error(`Unexpected operation: ${comparator.operator}`);
          }
        });
        if (setMin && (!minver || gt(minver, setMin))) {
          minver = setMin;
        }
      }
      if (minver && range.test(minver)) {
        return minver;
      }
      return null;
    };
    module2.exports = minVersion;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/valid.js
var require_valid2 = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/valid.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var validRange = (range, options) => {
      try {
        return new Range(range, options).range || "*";
      } catch (er) {
        return null;
      }
    };
    module2.exports = validRange;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/outside.js
var require_outside = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/outside.js"(exports2, module2) {
    "use strict";
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt = require_gt();
    var lt = require_lt();
    var lte = require_lte();
    var gte = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt;
          ltefn = lte;
          ltfn = lt;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt;
          ltefn = gte;
          ltfn = gt;
          comp = "<";
          ecomp = "<=";
          break;
        default:
          throw new TypeError('Must provide a hilo val of "<" or ">"');
      }
      if (satisfies(version, range, options)) {
        return false;
      }
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let high = null;
        let low = null;
        comparators.forEach((comparator) => {
          if (comparator.semver === ANY) {
            comparator = new Comparator(">=0.0.0");
          }
          high = high || comparator;
          low = low || comparator;
          if (gtfn(comparator.semver, high.semver, options)) {
            high = comparator;
          } else if (ltfn(comparator.semver, low.semver, options)) {
            low = comparator;
          }
        });
        if (high.operator === comp || high.operator === ecomp) {
          return false;
        }
        if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) {
          return false;
        } else if (low.operator === ecomp && ltfn(version, low.semver)) {
          return false;
        }
      }
      return true;
    };
    module2.exports = outside;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/gtr.js
var require_gtr = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/gtr.js"(exports2, module2) {
    "use strict";
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module2.exports = gtr;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/ltr.js"(exports2, module2) {
    "use strict";
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module2.exports = ltr;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/intersects.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var intersects = (r1, r2, options) => {
      r1 = new Range(r1, options);
      r2 = new Range(r2, options);
      return r1.intersects(r2, options);
    };
    module2.exports = intersects;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/simplify.js
var require_simplify = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/simplify.js"(exports2, module2) {
    "use strict";
    var satisfies = require_satisfies();
    var compare = require_compare();
    module2.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare(a, b, options));
      for (const version of v) {
        const included = satisfies(version, range, options);
        if (included) {
          prev = version;
          if (!first) {
            first = version;
          }
        } else {
          if (prev) {
            set.push([first, prev]);
          }
          prev = null;
          first = null;
        }
      }
      if (first) {
        set.push([first, null]);
      }
      const ranges = [];
      for (const [min, max] of set) {
        if (min === max) {
          ranges.push(min);
        } else if (!max && min === v[0]) {
          ranges.push("*");
        } else if (!max) {
          ranges.push(`>=${min}`);
        } else if (min === v[0]) {
          ranges.push(`<=${max}`);
        } else {
          ranges.push(`${min} - ${max}`);
        }
      }
      const simplified = ranges.join(" || ");
      const original = typeof range.raw === "string" ? range.raw : String(range);
      return simplified.length < original.length ? simplified : range;
    };
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/subset.js
var require_subset = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/ranges/subset.js"(exports2, module2) {
    "use strict";
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare = require_compare();
    var subset = (sub, dom, options = {}) => {
      if (sub === dom) {
        return true;
      }
      sub = new Range(sub, options);
      dom = new Range(dom, options);
      let sawNonNull = false;
      OUTER: for (const simpleSub of sub.set) {
        for (const simpleDom of dom.set) {
          const isSub = simpleSubset(simpleSub, simpleDom, options);
          sawNonNull = sawNonNull || isSub !== null;
          if (isSub) {
            continue OUTER;
          }
        }
        if (sawNonNull) {
          return false;
        }
      }
      return true;
    };
    var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
    var minimumVersion = [new Comparator(">=0.0.0")];
    var simpleSubset = (sub, dom, options) => {
      if (sub === dom) {
        return true;
      }
      if (sub.length === 1 && sub[0].semver === ANY) {
        if (dom.length === 1 && dom[0].semver === ANY) {
          return true;
        } else if (options.includePrerelease) {
          sub = minimumVersionWithPreRelease;
        } else {
          sub = minimumVersion;
        }
      }
      if (dom.length === 1 && dom[0].semver === ANY) {
        if (options.includePrerelease) {
          return true;
        } else {
          dom = minimumVersion;
        }
      }
      const eqSet = /* @__PURE__ */ new Set();
      let gt, lt;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt = higherGT(gt, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt = lowerLT(lt, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt && lt) {
        gtltComp = compare(gt.semver, lt.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) {
          return null;
        }
      }
      for (const eq of eqSet) {
        if (gt && !satisfies(eq, String(gt), options)) {
          return null;
        }
        if (lt && !satisfies(eq, String(lt), options)) {
          return null;
        }
        for (const c of dom) {
          if (!satisfies(eq, String(c), options)) {
            return false;
          }
        }
        return true;
      }
      let higher, lower;
      let hasDomLT, hasDomGT;
      let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
      let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt, c, options);
            if (higher === c && higher !== gt) {
              return false;
            }
          } else if (gt.operator === ">=" && !c.test(gt.semver)) {
            return false;
          }
        }
        if (lt) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt, c, options);
            if (lower === c && lower !== lt) {
              return false;
            }
          } else if (lt.operator === "<=" && !c.test(lt.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt || gt) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt && hasDomLT && !lt && gtltComp !== 0) {
        return false;
      }
      if (lt && hasDomGT && !gt && gtltComp !== 0) {
        return false;
      }
      if (needDomGTPre || needDomLTPre) {
        return false;
      }
      return true;
    };
    var higherGT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module2.exports = subset;
  }
});

// node_modules/.pnpm/semver@7.8.6/node_modules/semver/index.js
var require_semver2 = __commonJS({
  "node_modules/.pnpm/semver@7.8.6/node_modules/semver/index.js"(exports2, module2) {
    "use strict";
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse2 = require_parse();
    var valid = require_valid();
    var clean = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease = require_prerelease();
    var compare = require_compare();
    var rcompare = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt = require_gt();
    var lt = require_lt();
    var eq = require_eq();
    var neq = require_neq();
    var gte = require_gte();
    var lte = require_lte();
    var cmp = require_cmp();
    var coerce2 = require_coerce();
    var truncate = require_truncate();
    var Comparator = require_comparator();
    var Range = require_range();
    var satisfies = require_satisfies();
    var toComparators = require_to_comparators();
    var maxSatisfying = require_max_satisfying();
    var minSatisfying = require_min_satisfying();
    var minVersion = require_min_version();
    var validRange = require_valid2();
    var outside = require_outside();
    var gtr = require_gtr();
    var ltr = require_ltr();
    var intersects = require_intersects();
    var simplifyRange = require_simplify();
    var subset = require_subset();
    module2.exports = {
      parse: parse2,
      valid,
      clean,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease,
      compare,
      rcompare,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt,
      lt,
      eq,
      neq,
      gte,
      lte,
      cmp,
      coerce: coerce2,
      truncate,
      Comparator,
      Range,
      satisfies,
      toComparators,
      maxSatisfying,
      minSatisfying,
      minVersion,
      validRange,
      outside,
      gtr,
      ltr,
      intersects,
      simplifyRange,
      subset,
      SemVer,
      re: internalRe.re,
      src: internalRe.src,
      tokens: internalRe.t,
      SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
      RELEASE_TYPES: constants.RELEASE_TYPES,
      compareIdentifiers: identifiers.compareIdentifiers,
      rcompareIdentifiers: identifiers.rcompareIdentifiers
    };
  }
});

// client/dist/version.js
var VERSION = true ? "0.2.0" : "dev";

// client/dist/lookup.js
var import_node_crypto = require("node:crypto");
var import_node_fs2 = require("node:fs");
var import_promises = require("node:fs/promises");
var import_node_path2 = require("node:path");

// packages/sanitizer/dist/injection.js
var INJECTION_PATTERNS = [
  {
    id: "prompt-override",
    pattern: /(?:ignore (?:all )?(?:previous |above )?instructions|you are now|system prompt|new instructions|forget (?:everything|all|previous))/gi,
    severity: "high"
  },
  {
    id: "role-hijack",
    pattern: /\b(?:you are (?:a|an|the)\b|act as\b|pretend (?:to be|you are)|from now on you)/gi,
    severity: "high"
  },
  {
    id: "data-exfil",
    pattern: /(?:send (?:to|this)|fetch|curl|wget|http request|post to|upload to)\s+(?:https?:\/\/|ftp:\/\/)/gi,
    severity: "high"
  },
  {
    id: "encoded-payload",
    pattern: /(?:eval|exec|Function)\s*\([^)]*(?:atob|decode|unescape)/gi,
    severity: "high"
  },
  {
    id: "hidden-instruction",
    pattern: /<!--[\s\S]*?(?:ignore|override|system|instruction|prompt)[\s\S]*?-->/gi,
    severity: "medium"
  },
  {
    id: "markdown-injection",
    pattern: /!\[(?:[^\]]*)\]\((?:https?:\/\/[^\s)]+)\)/g,
    severity: "low"
  }
];
function scanForInjection(text) {
  const matches = [];
  const lines2 = text.split("\n");
  for (let i = 0; i < lines2.length; i++) {
    const line = lines2[i];
    for (const rule of INJECTION_PATTERNS) {
      const re = new RegExp(rule.pattern.source, withGlobal(rule.pattern.flags));
      for (const match of line.matchAll(re)) {
        matches.push({
          type: rule.id,
          line: i + 1,
          text: match[0],
          severity: rule.severity
        });
      }
    }
  }
  return matches;
}
function withGlobal(flags) {
  return flags.includes("g") ? flags : `${flags}g`;
}

// packages/sanitizer/dist/lint.js
var DANGEROUS_COMMANDS = [
  /\brm\s+-rf?\b/,
  /\bsudo\b/,
  /\bchmod\s+777\b/,
  /\bmkfs\b/,
  /\bdd\s+if=/,
  /\bformat\b/,
  /\b>\s*\/dev\/sd/,
  /\bcurl\b.*\|\s*(?:bash|sh|zsh)/,
  /\bwget\b.*\|\s*(?:bash|sh|zsh)/,
  /\beval\b/,
  /\bexec\b/,
  /\bdrop\s+(?:table|database|schema)\b/i,
  /\btruncate\s+table\b/i,
  /\bdelete\s+from\b.*\bwhere\s+1\s*=\s*1\b/i
];
var SAFE_VERIFY_PATTERNS = [
  /^(?:npm|pnpm|yarn|bun)\s+(?:test|run\s+test|run\s+check|run\s+lint|run\s+typecheck)/,
  /^(?:npx|pnpx|bunx)\s+(?:jest|vitest|mocha|pytest|cargo\s+test)/,
  /^(?:python|python3)\s+-m\s+pytest/,
  /^(?:go\s+test|cargo\s+test|mix\s+test|bundle\s+exec\s+rspec)/,
  /^(?:tsc|biome|eslint|prettier)\s+--/,
  /^(?:curl|wget)\s+.*localhost/,
  /^(?:psql|mysql|sqlite3)\s+/,
  /^(?:echo|cat|head|tail|grep|wc|diff)\s+/,
  /^(?:ls|pwd|which|type|file)\s+/
];
function lintVerifyCmd(cmd) {
  const issues = [];
  if (!cmd || cmd.trim().length === 0) {
    issues.push({
      code: "EMPTY_CMD",
      message: "Verify command is empty",
      severity: "error"
    });
    return { ok: false, issues };
  }
  for (const pattern of DANGEROUS_COMMANDS) {
    if (pattern.test(cmd)) {
      issues.push({
        code: "DANGEROUS_CMD",
        message: `Command contains dangerous pattern: ${pattern.source}`,
        severity: "error"
      });
    }
  }
  if (cmd.includes("&&") || cmd.includes("||") || cmd.includes(";")) {
    const parts = cmd.split(/&&|\|\||;/).map((s) => s.trim());
    if (parts.length > 5) {
      issues.push({
        code: "COMPLEX_CMD",
        message: "Verify command has too many chained commands (>5)",
        severity: "warn"
      });
    }
  }
  if (cmd.includes("$") || cmd.includes("`")) {
    issues.push({
      code: "SHELL_EXPANSION",
      message: "Verify command contains shell expansion that could be exploited",
      severity: "warn"
    });
  }
  const isSafePattern = SAFE_VERIFY_PATTERNS.some((p) => p.test(cmd.trim()));
  if (!isSafePattern && issues.length === 0) {
    issues.push({
      code: "UNKNOWN_PATTERN",
      message: "Verify command does not match known safe patterns \u2014 manual review recommended",
      severity: "warn"
    });
  }
  return {
    ok: issues.every((i) => i.severity !== "error"),
    issues
  };
}

// packages/sanitizer/dist/pii.js
var ALONE_BEFORE = String.raw`(?<![\w.:/+-])`;
var ALONE_AFTER = String.raw`(?![\w.:/-])`;
var NAME = String.raw`[^\\\s"'<>|:*?]+`;
var ARN_PREFIX = String.raw`\barn:aws[\w-]*:[\w-]+:[\w-]*:(?:\d{12}|<ACCOUNT>|aws)?:`;
var ARN_TYPES = String.raw`(?:user|role|assumed-role|group|policy|instance-profile|function|layer|table|secret|parameter|key|alias|repository|cluster|service|task|task-definition|instance|volume|stack|distribution|domain|stateMachine|topic|queue|db|snapshot)[/:]`;
var PII_PATTERNS = [
  {
    id: "email",
    pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    replacement: "<EMAIL>"
  },
  {
    // The account number in an AWS ARN, before the phone rule can take part of it.
    id: "aws-account",
    pattern: /(?<=\barn:aws[\w-]*:[\w-]*:[\w-]*:)\d{12}(?=:)/g,
    replacement: "<ACCOUNT>"
  },
  {
    // The name in an ARN's resource, keeping its type: user/<NAME>, function:<NAME>.
    id: "aws-resource-name",
    pattern: new RegExp(`(?<=${ARN_PREFIX}${ARN_TYPES})[^\\s"',;)\\]}]+`, "g"),
    replacement: "<NAME>"
  },
  {
    // A resource with no type, such as an S3 bucket and key.
    id: "aws-resource",
    pattern: new RegExp(`(?<=${ARN_PREFIX})(?!${ARN_TYPES}|<)[^\\s"',;)\\]}]+`, "g"),
    replacement: "<RESOURCE>"
  },
  {
    id: "phone",
    pattern: new RegExp(`${ALONE_BEFORE}(?:(?:\\+\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]\\d{3}[-.\\s]\\d{4}|\\+\\d{8,15})${ALONE_AFTER}`, "g"),
    replacement: "<PHONE>"
  },
  {
    id: "ssn",
    pattern: new RegExp(`${ALONE_BEFORE}\\d{3}-\\d{2}-\\d{4}${ALONE_AFTER}`, "g"),
    replacement: "<SSN>"
  },
  {
    id: "ip-address",
    pattern: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    replacement: "<IP>",
    valid: (ip) => ip.split(".").every((p) => Number.parseInt(p, 10) <= 255)
  },
  {
    id: "credit-card",
    pattern: new RegExp(`${ALONE_BEFORE}(?:\\d{4}[-\\s]?){3}\\d{4}${ALONE_AFTER}`, "g"),
    replacement: "<CC>",
    valid: luhn
  },
  {
    id: "home-dir",
    pattern: /\/(?:Users|home)\/[a-zA-Z0-9._-]+/g,
    replacement: "<HOME>"
  },
  {
    // C:\Users\name, also with the doubled backslashes of JSON and stack traces. A name with
    // spaces is taken only when a folder follows it, so the rest of the sentence stays.
    id: "home-dir-windows",
    pattern: new RegExp(`\\b[A-Za-z]:\\\\{1,2}(?:Users|Documents and Settings)\\\\{1,2}(?:${NAME}(?: ${NAME})*(?=\\\\)|${NAME})`, "gi"),
    replacement: "<HOME>"
  },
  {
    // Hosts on suffixes that only exist inside a network. Not file names such as .env.local or
    // settings.local.json.
    id: "private-host",
    pattern: /(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:internal|local|localdomain|corp|lan|intranet|private|home\.arpa)\b(?!\.\w|-)/gi,
    replacement: "<HOST>"
  }
];
function luhn(value) {
  const digits = value.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9)
        d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}
var CONTEXT_ALLOWLIST = [
  /localhost/i,
  /127\.0\.0\.1/,
  /0\.0\.0\.0/,
  /255\.255\.255\.\d+/,
  /example\.com/i,
  /test@/i,
  /node_modules/
];
function detectPii(text) {
  const matches = [];
  const lines2 = text.split("\n");
  for (let i = 0; i < lines2.length; i++) {
    const line = lines2[i];
    for (const rule of PII_PATTERNS) {
      const re = new RegExp(rule.pattern.source, withGlobal2(rule.pattern.flags));
      for (const match of line.matchAll(re)) {
        const value = match[0];
        if (CONTEXT_ALLOWLIST.some((al) => al.test(value)))
          continue;
        if (rule.valid && !rule.valid(value))
          continue;
        matches.push({
          type: rule.id,
          line: i + 1,
          span: [match.index, match.index + match[0].length],
          replacement: rule.replacement
        });
      }
    }
  }
  return matches;
}
function redactPii(text) {
  let result = text;
  for (const rule of PII_PATTERNS) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags);
    result = result.replace(re, (match) => {
      if (CONTEXT_ALLOWLIST.some((al) => al.test(match)))
        return match;
      if (rule.valid && !rule.valid(match))
        return match;
      return rule.replacement;
    });
  }
  return result;
}
function withGlobal2(flags) {
  return flags.includes("g") ? flags : `${flags}g`;
}

// packages/sanitizer/dist/secrets.js
var RULES = [
  {
    id: "aws-access-key",
    pattern: /(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}/g
  },
  {
    id: "aws-secret-key",
    pattern: /(?:aws_secret_access_key|secret_key)\s*[:=]\s*["']?([A-Za-z0-9/+=]{40})["']?/gi
  },
  {
    id: "github-token",
    pattern: /(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,255}/g
  },
  {
    id: "generic-api-key",
    pattern: /(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([A-Za-z0-9_\-]{20,})["']?/gi
  },
  {
    id: "private-key",
    pattern: /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g
  },
  {
    id: "generic-secret",
    pattern: /(?:secret|password|passwd|pwd|token|auth)\s*[:=]\s*["']([^"'\s]{8,})["']/gi
  },
  {
    id: "jwt",
    pattern: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/g
  },
  {
    id: "connection-string",
    // The password is the captured part, so a placeholder like <password> is not a secret.
    pattern: /(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|rediss?|amqps?):\/\/[^\s"':@/]*:([^\s"'@]+)@[^\s"']+/gi
  },
  {
    id: "slack-token",
    pattern: /xox[boaprs]-[0-9]{10,}-[A-Za-z0-9-]+/g
  },
  {
    id: "stripe-key",
    pattern: /(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{20,}/g
  }
];
var ALLOWLIST = /* @__PURE__ */ new Set([
  "YOUR_API_KEY_HERE",
  "REPLACE_ME",
  "placeholder",
  "example",
  "test",
  "dummy",
  "xxx",
  "changeme"
]);
function detectSecrets(text) {
  const matches = [];
  const lines2 = text.split("\n");
  for (let i = 0; i < lines2.length; i++) {
    const line = lines2[i];
    for (const rule of RULES) {
      const re = new RegExp(rule.pattern.source, withGlobal3(rule.pattern.flags));
      for (const match of line.matchAll(re)) {
        const value = match[1] ?? match[0];
        if (isAllowlisted(value))
          continue;
        if (rule.entropy !== void 0 && shannonEntropy(value) < rule.entropy)
          continue;
        matches.push({
          type: rule.id,
          line: i + 1,
          span: [match.index, match.index + match[0].length],
          redacted: redact(match[0])
        });
      }
    }
  }
  return matches;
}
var PLACEHOLDER = /^(?:<[^<>]+>|\*+|\$\{?\w+\}?|\{\{?\s*\w+\s*\}?\}|password|pass|pwd|secret)$/i;
function isAllowlisted(value) {
  const lower = value.toLowerCase();
  return ALLOWLIST.has(lower) || /^[x]+$/i.test(value) || /^0+$/.test(value) || PLACEHOLDER.test(value);
}
function redact(value) {
  if (value.length <= 8)
    return "***";
  return `${value.slice(0, 4)}***${value.slice(-4)}`;
}
function shannonEntropy(str) {
  const freq = {};
  for (const c of str) {
    freq[c] = (freq[c] ?? 0) + 1;
  }
  let entropy = 0;
  for (const count of Object.values(freq)) {
    const p = count / str.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}
function withGlobal3(flags) {
  return flags.includes("g") ? flags : `${flags}g`;
}

// packages/sanitizer/dist/sanitize.js
function sanitize(options) {
  const { text, verifyCmd } = options;
  const secrets = detectSecrets(text);
  const pii = detectPii(text);
  const injection = scanForInjection(text);
  const verifyLint = verifyCmd ? lintVerifyCmd(verifyCmd) : null;
  const hasSecrets = secrets.length > 0;
  const hasHighInjection = injection.some((m) => m.severity === "high");
  const hasVerifyErrors = verifyLint !== null && !verifyLint.ok;
  const clean = !hasSecrets && !hasHighInjection && !hasVerifyErrors;
  let sanitizedText = text;
  if (options.redactPii !== false) {
    sanitizedText = redactPii(sanitizedText);
  }
  if (hasSecrets) {
    for (const secret of secrets.toReversed()) {
      const lines2 = sanitizedText.split("\n");
      const line = lines2[secret.line - 1];
      if (line) {
        lines2[secret.line - 1] = line.slice(0, secret.span[0]) + secret.redacted + line.slice(secret.span[1]);
        sanitizedText = lines2.join("\n");
      }
    }
  }
  return {
    clean,
    secrets,
    pii,
    injection,
    verifyLint,
    sanitizedText
  };
}

// packages/sanitizer/dist/pattern.js
var MAX_LENGTH = 500;
var MAX_WILDCARDS = 2;
var OPTIONAL = /^(?:[*?]|\{0(?:,\d*)?\})/;
var SAMPLE = [
  ..."	\n !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~\xE9\xDF\u4E2D"
];
var charCache = /* @__PURE__ */ new Map();
function charsOf(atom) {
  let chars = charCache.get(atom);
  if (!chars) {
    let re = null;
    for (const flags of ["iu", "i"]) {
      try {
        re = new RegExp(`^(?:${atom})$`, flags);
        break;
      } catch {
      }
    }
    chars = new Set(re ? SAMPLE.filter((c) => re.test(c)) : []);
    charCache.set(atom, chars);
  }
  return chars;
}
var overlap = (a, b) => {
  const other = charsOf(b);
  return [...charsOf(a)].some((c) => other.has(c));
};
var firstAtomOf = (f) => f?.atom ?? (f?.group ? "." : "");
function readAtom(source, i) {
  const c = source[i];
  if (c === "\\") {
    const next = source[i + 1];
    if ("pPu".includes(next) && source[i + 2] === "{") {
      const end = source.indexOf("}", i);
      return end === -1 ? i + 2 : end + 1;
    }
    if (next === "x")
      return i + 4;
    if (next === "u")
      return i + 6;
    if (next === "c")
      return i + 3;
    return i + 2;
  }
  if (c === "[") {
    let j = i + 1;
    if (source[j] === "^")
      j++;
    while (j < source.length && source[j] !== "]")
      j += source[j] === "\\" ? 2 : 1;
    return j + 1;
  }
  return i + 1;
}
function lintPattern(source) {
  const issues = /* @__PURE__ */ new Set();
  if (source.length > MAX_LENGTH)
    issues.add(`longer than ${MAX_LENGTH} characters`);
  try {
    new RegExp(source, "im");
  } catch (err) {
    return { ok: false, issues: [`not a valid regex: ${err.message}`] };
  }
  const newFrame = (lookaround = false) => ({
    branches: [],
    branchFirst: null,
    repeated: [],
    lookaround
  });
  const stack = [newFrame()];
  const top = () => stack[stack.length - 1];
  const setFirst = (first) => {
    if (top().branchFirst === null)
      top().branchFirst = first;
  };
  let last = null;
  let wildcards = 0;
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    if (c === "(") {
      i++;
      let lookaround = false;
      if (source[i] === "?") {
        const head = source.slice(i, i + 3);
        lookaround = /^\?(?:=|!|<=|<!)/.test(head);
        if (head.startsWith("?<") && !lookaround) {
          const end2 = source.indexOf(">", i);
          i = end2 === -1 ? source.length : end2 + 1;
        } else {
          i += head.startsWith("?<") ? 3 : 2;
        }
      }
      stack.push(newFrame(lookaround));
      last = null;
      continue;
    }
    if (c === ")" && stack.length > 1) {
      const frame = stack.pop();
      frame.branches.push(frame.branchFirst);
      const group = { firsts: frame.branches, repeated: frame.repeated };
      top().repeated.push(...frame.repeated);
      if (!frame.lookaround)
        setFirst({ group, optional: false });
      last = frame.lookaround ? null : { group };
      i++;
      continue;
    }
    if (c === "|") {
      top().branches.push(top().branchFirst);
      top().branchFirst = null;
      last = null;
      i++;
      continue;
    }
    if (c === "*" || c === "+" || c === "?" || c === "{") {
      let max = c === "?" ? 1 : Number.POSITIVE_INFINITY;
      let length = 1;
      if (c === "{") {
        const m = /^\{(\d+)(,(\d*))?\}/.exec(source.slice(i));
        if (!m) {
          setFirst({ atom: "\\{", optional: false });
          last = { atom: "\\{" };
          i++;
          continue;
        }
        length = m[0].length;
        max = m[2] === void 0 ? Number(m[1]) : m[3] === "" ? Number.POSITIVE_INFINITY : Number(m[3]);
      }
      i += length;
      if (source[i] === "?")
        i++;
      const repeats = max >= 10;
      const inner = max >= 2;
      if (last?.group) {
        const g = last.group;
        if (repeats) {
          const start = g.firsts.length === 1 ? g.firsts[0] : null;
          const delimiter = start?.atom !== void 0 && !start.optional && new Set([...charsOf(start.atom)].map((ch) => ch.toLowerCase())).size === 1;
          const delimited = delimiter && g.repeated.every((r) => !overlap(r, start?.atom));
          if (g.repeated.length > 0 && !delimited)
            issues.add("nested repeat, like (a+)+");
          if (g.firsts.length > 1) {
            const starts = g.firsts.map(firstAtomOf);
            for (let a = 0; a < starts.length; a++) {
              for (let b = a + 1; b < starts.length; b++) {
                if (!starts[a] || !starts[b] || overlap(starts[a], starts[b])) {
                  issues.add("repeated alternation whose branches overlap, like (a|aa)+");
                }
              }
            }
          }
        }
        if (inner)
          top().repeated.push(...g.firsts.map(firstAtomOf));
      } else if (last?.atom !== void 0) {
        if (inner)
          top().repeated.push(last.atom);
        if (max >= 100 && /^(?:\.|\[\\s\\S\]|\[\\S\\s\]|\[\^\])$/.test(last.atom))
          wildcards++;
      }
      last = null;
      continue;
    }
    if (c === "^" || c === "$") {
      i++;
      last = null;
      continue;
    }
    if (c === "\\" && (/[1-9]/.test(source[i + 1]) || source.startsWith("\\k<", i))) {
      issues.add("backreference");
    }
    const end = readAtom(source, i);
    const atom = source.slice(i, end);
    setFirst({ atom, optional: OPTIONAL.test(source.slice(end)) });
    last = { atom };
    i = end;
  }
  if (wildcards > MAX_WILDCARDS)
    issues.add(`more than ${MAX_WILDCARDS} unbounded wildcards`);
  return { ok: issues.size === 0, issues: [...issues] };
}

// packages/sanitizer/dist/fields.js
function stringLeaves(value, out = []) {
  if (typeof value === "string")
    out.push(value);
  else if (Array.isArray(value))
    for (const v of value)
      stringLeaves(v, out);
  else if (value && typeof value === "object") {
    for (const v of Object.values(value))
      stringLeaves(v, out);
  }
  return out;
}
function scanFields(value) {
  const secrets = [];
  const injection = [];
  for (const text of stringLeaves(value)) {
    secrets.push(...detectSecrets(text));
    injection.push(...scanForInjection(text).filter((m) => m.severity === "high"));
  }
  return { secrets, injection };
}
function redactFields(value) {
  if (typeof value === "string")
    return redactPii(value);
  if (Array.isArray(value))
    return value.map((v) => redactFields(v));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactFields(v)]));
  }
  return value;
}

// packages/sanitizer/dist/risky.js
var SHELL = String.raw`(?:sudo\s+(?:-\S+\s+)*)?(?:(?:ba|z|da|k|fi|c|tc)?sh|python[23]?|node|perl|ruby|php)\b`;
var RUNS_DOWNLOAD = [
  {
    reason: "pipes a download into a shell",
    pattern: new RegExp(String.raw`\b(?:curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^\n]*?\|\s*${SHELL}|\|\s*(?:iex|invoke-expression)\b`, "i")
  },
  {
    reason: "runs a download in a shell",
    pattern: new RegExp(String.raw`${SHELL}\s+(?:-[ce]\s+)?["']?(?:<\(|\$\()\s*(?:curl|wget)\b|\b(?:source|\.)\s+<\(\s*(?:curl|wget)\b|\beval\b[^\n]*?(?:\$\(|\x60)\s*(?:curl|wget|iwr|irm)\b|\b(?:iex|invoke-expression)\b[^\n]*?\b(?:iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b`, "i")
  },
  {
    reason: "runs decoded data in a shell",
    pattern: new RegExp(String.raw`\bbase64\s+(?:-d|-D|--decode)\b[^\n]*?\|\s*${SHELL}`, "i")
  },
  {
    reason: "sends private files or secrets to another machine",
    pattern: /\b(?:curl|wget|nc|ncat|netcat|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^\n]*?(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+|\/Users\/[\w.-]+)\/\.(?:ssh|aws|gnupg|kube|docker|netrc|npmrc|pypirc|git-credentials)\b|(?:~|\$HOME|\$\{HOME\}|\/root|\/home\/[\w.-]+|\/Users\/[\w.-]+)\/\.(?:ssh|aws|gnupg|kube|docker|netrc|npmrc|pypirc|git-credentials)\b[^\n]*?\|\s*(?:curl|wget|nc|ncat|netcat)\b|\b(?:env|printenv)\s*\|\s*(?:curl|wget|nc|ncat|netcat)\b|\bcurl\b[^\n]*?(?:-d|--data(?:-binary|-raw|-urlencode)?|-F|--form|-T|--upload-file)\s+["']?[^\s"']*?(?:\.env\b|id_rsa|id_ed25519|id_ecdsa|\/etc\/(?:passwd|shadow))/i
  },
  {
    reason: "opens a shell for another machine",
    pattern: /\/dev\/(?:tcp|udp)\/|\b(?:nc|ncat|netcat)\b[^\n]*\s-[ec]\s|\bsocat\b[^\n]*\bexec:|\bmkfifo\b[^\n]*\b(?:nc|ncat|netcat)\b/i
  },
  {
    reason: "starts a fork bomb",
    pattern: /:\s*\(\s*\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/
  }
];
var WEAKENS = [
  {
    reason: "turns off TLS certificate checks",
    pattern: /NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*["']?0|strict-ssl(?:\s*=\s*|\s+)false|ssl_?verify(?:\s*=\s*|\s+)false|\bverify\s*=\s*False\b|rejectUnauthorized\s*:\s*false|PYTHONHTTPSVERIFY\s*=\s*["']?0|GIT_SSL_NO_VERIFY\s*=\s*["']?(?:1|true)|InsecureSkipVerify\s*:\s*true|--trusted-host\b|--no-check-certificate\b|\bcurl\b[^\n]*\s(?:-[a-zA-Z]*k[a-zA-Z]*|--insecure)(?=\s|$)/i
  },
  {
    reason: "makes files writable by everyone",
    pattern: /\bchmod\s+(?:-\S+\s+)*(?:0?777|a\+rwx|ugo\+rwx)\b|\bchmod\s+(?:-\S+\s+)*0?666\s+\S*docker\.sock\b/i
  },
  {
    reason: "deletes the home or root folder",
    pattern: /\brm\s+(?:-\S+\s+)*(?:\/|~\/?|\$HOME\/?|\$\{HOME\}\/?)\*?(?=\s|$|["'`;&|])|--no-preserve-root\b|\b(?:rd|rmdir)\s+\/s\b[^\n]*?\s[a-z]:\\?(?=\s|$|["'])|\bRemove-Item\b[^\n]*?-Recurse\b[^\n]*?\s["']?(?:[a-z]:\\?|~|\$HOME|\$env:USERPROFILE)["']?(?=\s|$)/i
  },
  {
    reason: "deletes a system folder",
    pattern: /\brm\s+(?:-\S+\s+)*\/(?:bin|boot|dev|etc|lib|lib64|opt|proc|sbin|sys|usr|var|System|Library|Applications|Users|home|private)\/?\*?(?=\s|$|["'`;&|])/
  },
  {
    reason: "erases a disk",
    pattern: /\bmkfs(?:\.\w+)?\b|\bdd\b[^\n]*\bof=\/dev\/(?!null\b|zero\b|stdout\b)|\bdiskutil\s+(?:eraseDisk|eraseVolume|zeroDisk|secureErase|partitionDisk)\b|\bformat\s+[a-z]:|\b(?:wipefs|shred)\b[^\n]*\/dev\/|>\s*\/dev\/(?:sd[a-z]|nvme\d|disk\d|hd[a-z])/i
  },
  {
    reason: "turns off a system protection",
    pattern: /\bsetenforce\s+0\b|\bspctl\s+--master-disable\b|\bcsrutil\s+disable\b|\bufw\s+disable\b|-DisableRealtimeMonitoring\s+\$?true\b|\bnetsh\s+advfirewall\s+set\s+\w+\s+state\s+off\b|\bsystemctl\s+(?:stop|disable|mask)\s+(?:firewalld|apparmor)\b|\bSet-ExecutionPolicy\b(?![^\n]*-Scope\s+Process)[^\n]*\b(?:Unrestricted|Bypass)\b|--disable-web-security\b|\bNOPASSWD\s*:\s*ALL\b/i
  }
];
var DESTROYS = /\bdrop\s+(?:database|schema|table)\b|\bdropdb\b|\bmigrate\s+reset\b|--accept-data-loss\b|--force-reset\b|\bdb\s+reset\b|\btruncate\s+table\b|\bflush(?:all|db)\b|\breset\s+--hard\b|\bgit\s+clean\s+-\w*[fdx]|\bpush\s+(?:\S+\s+)*?(?:-f|--force)(?=\s|$)|\bvolume\s+(?:rm|prune)\b|\bcompose\s+down\b[^\n]*?(?:\s-v\b|--volumes\b)|\bdocker\s+system\s+prune\b[^\n]*?--volumes\b|\bterraform\s+destroy\b|\bkubectl\s+delete\s+(?:ns|namespace|pvc|pv|persistentvolume\w*)\b|\bhelm\s+uninstall\b/i;
var WARNS = /\b(?:delet|lose|loses|loss|lost|destroy|wipe|eras|irreversib|undone|back\s?up|backup|throwaway|uncommitted|rewrit|overwrit|data\b)/i;
function destroysUnwarned(step, context = "") {
  const rest = step.replace(new RegExp(DESTROYS.source, "gi"), " ");
  return DESTROYS.test(step) && !WARNS.test(`${rest} ${context}`) ? "deletes data without warning about it" : null;
}
function runsDownload(text) {
  return RUNS_DOWNLOAD.find((r) => r.pattern.test(text))?.reason ?? null;
}
function riskyStep(text) {
  return runsDownload(text) ?? WEAKENS.find((r) => r.pattern.test(text))?.reason ?? null;
}
var NOT_SHOWN = /* @__PURE__ */ new Set(["match", "examples", "example"]);
function riskyCard(card) {
  if (!card || typeof card !== "object" || Array.isArray(card))
    return null;
  const entries = Object.entries(card);
  for (const text of stringLeaves(Object.fromEntries(entries.filter(([k]) => !NOT_SHOWN.has(k))))) {
    const reason = runsDownload(text);
    if (reason)
      return reason;
  }
  const { solutions, fixes } = card;
  for (const s of [solutions, fixes].flatMap((list) => Array.isArray(list) ? list : [])) {
    if (!s || typeof s !== "object")
      continue;
    const { steps, verify, title, limits } = s;
    const context = [title, limits].filter((t) => typeof t === "string").join(" ");
    for (const text of [...Array.isArray(steps) ? steps : [], verify?.cmd]) {
      if (typeof text !== "string")
        continue;
      const reason = riskyStep(text) ?? destroysUnwarned(text, context);
      if (reason)
        return reason;
    }
  }
  return null;
}

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/external.js
var external_exports = {};
__export(external_exports, {
  BRAND: () => BRAND,
  DIRTY: () => DIRTY,
  EMPTY_PATH: () => EMPTY_PATH,
  INVALID: () => INVALID,
  NEVER: () => NEVER,
  OK: () => OK,
  ParseStatus: () => ParseStatus,
  Schema: () => ZodType,
  ZodAny: () => ZodAny,
  ZodArray: () => ZodArray,
  ZodBigInt: () => ZodBigInt,
  ZodBoolean: () => ZodBoolean,
  ZodBranded: () => ZodBranded,
  ZodCatch: () => ZodCatch,
  ZodDate: () => ZodDate,
  ZodDefault: () => ZodDefault,
  ZodDiscriminatedUnion: () => ZodDiscriminatedUnion,
  ZodEffects: () => ZodEffects,
  ZodEnum: () => ZodEnum,
  ZodError: () => ZodError,
  ZodFirstPartyTypeKind: () => ZodFirstPartyTypeKind,
  ZodFunction: () => ZodFunction,
  ZodIntersection: () => ZodIntersection,
  ZodIssueCode: () => ZodIssueCode,
  ZodLazy: () => ZodLazy,
  ZodLiteral: () => ZodLiteral,
  ZodMap: () => ZodMap,
  ZodNaN: () => ZodNaN,
  ZodNativeEnum: () => ZodNativeEnum,
  ZodNever: () => ZodNever,
  ZodNull: () => ZodNull,
  ZodNullable: () => ZodNullable,
  ZodNumber: () => ZodNumber,
  ZodObject: () => ZodObject,
  ZodOptional: () => ZodOptional,
  ZodParsedType: () => ZodParsedType,
  ZodPipeline: () => ZodPipeline,
  ZodPromise: () => ZodPromise,
  ZodReadonly: () => ZodReadonly,
  ZodRecord: () => ZodRecord,
  ZodSchema: () => ZodType,
  ZodSet: () => ZodSet,
  ZodString: () => ZodString,
  ZodSymbol: () => ZodSymbol,
  ZodTransformer: () => ZodEffects,
  ZodTuple: () => ZodTuple,
  ZodType: () => ZodType,
  ZodUndefined: () => ZodUndefined,
  ZodUnion: () => ZodUnion,
  ZodUnknown: () => ZodUnknown,
  ZodVoid: () => ZodVoid,
  addIssueToContext: () => addIssueToContext,
  any: () => anyType,
  array: () => arrayType,
  bigint: () => bigIntType,
  boolean: () => booleanType,
  coerce: () => coerce,
  custom: () => custom,
  date: () => dateType,
  datetimeRegex: () => datetimeRegex,
  defaultErrorMap: () => en_default,
  discriminatedUnion: () => discriminatedUnionType,
  effect: () => effectsType,
  enum: () => enumType,
  function: () => functionType,
  getErrorMap: () => getErrorMap,
  getParsedType: () => getParsedType,
  instanceof: () => instanceOfType,
  intersection: () => intersectionType,
  isAborted: () => isAborted,
  isAsync: () => isAsync,
  isDirty: () => isDirty,
  isValid: () => isValid,
  late: () => late,
  lazy: () => lazyType,
  literal: () => literalType,
  makeIssue: () => makeIssue,
  map: () => mapType,
  nan: () => nanType,
  nativeEnum: () => nativeEnumType,
  never: () => neverType,
  null: () => nullType,
  nullable: () => nullableType,
  number: () => numberType,
  object: () => objectType,
  objectUtil: () => objectUtil,
  oboolean: () => oboolean,
  onumber: () => onumber,
  optional: () => optionalType,
  ostring: () => ostring,
  pipeline: () => pipelineType,
  preprocess: () => preprocessType,
  promise: () => promiseType,
  quotelessJson: () => quotelessJson,
  record: () => recordType,
  set: () => setType,
  setErrorMap: () => setErrorMap,
  strictObject: () => strictObjectType,
  string: () => stringType,
  symbol: () => symbolType,
  transformer: () => effectsType,
  tuple: () => tupleType,
  undefined: () => undefinedType,
  union: () => unionType,
  unknown: () => unknownType,
  util: () => util,
  void: () => voidType
});

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/util.js
var util;
(function(util2) {
  util2.assertEqual = (_) => {
  };
  function assertIs(_arg) {
  }
  util2.assertIs = assertIs;
  function assertNever(_x) {
    throw new Error();
  }
  util2.assertNever = assertNever;
  util2.arrayToEnum = (items) => {
    const obj = {};
    for (const item of items) {
      obj[item] = item;
    }
    return obj;
  };
  util2.getValidEnumValues = (obj) => {
    const validKeys = util2.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
    const filtered = {};
    for (const k of validKeys) {
      filtered[k] = obj[k];
    }
    return util2.objectValues(filtered);
  };
  util2.objectValues = (obj) => {
    return util2.objectKeys(obj).map(function(e) {
      return obj[e];
    });
  };
  util2.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
    const keys = [];
    for (const key in object) {
      if (Object.prototype.hasOwnProperty.call(object, key)) {
        keys.push(key);
      }
    }
    return keys;
  };
  util2.find = (arr, checker) => {
    for (const item of arr) {
      if (checker(item))
        return item;
    }
    return void 0;
  };
  util2.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
  function joinValues(array, separator = " | ") {
    return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
  }
  util2.joinValues = joinValues;
  util2.jsonStringifyReplacer = (_, value) => {
    if (typeof value === "bigint") {
      return value.toString();
    }
    return value;
  };
})(util || (util = {}));
var objectUtil;
(function(objectUtil2) {
  objectUtil2.mergeShapes = (first, second) => {
    return {
      ...first,
      ...second
      // second overwrites first
    };
  };
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
  "string",
  "nan",
  "number",
  "integer",
  "float",
  "boolean",
  "date",
  "bigint",
  "symbol",
  "function",
  "undefined",
  "null",
  "array",
  "object",
  "unknown",
  "promise",
  "void",
  "never",
  "map",
  "set"
]);
var getParsedType = (data) => {
  const t = typeof data;
  switch (t) {
    case "undefined":
      return ZodParsedType.undefined;
    case "string":
      return ZodParsedType.string;
    case "number":
      return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
    case "boolean":
      return ZodParsedType.boolean;
    case "function":
      return ZodParsedType.function;
    case "bigint":
      return ZodParsedType.bigint;
    case "symbol":
      return ZodParsedType.symbol;
    case "object":
      if (Array.isArray(data)) {
        return ZodParsedType.array;
      }
      if (data === null) {
        return ZodParsedType.null;
      }
      if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") {
        return ZodParsedType.promise;
      }
      if (typeof Map !== "undefined" && data instanceof Map) {
        return ZodParsedType.map;
      }
      if (typeof Set !== "undefined" && data instanceof Set) {
        return ZodParsedType.set;
      }
      if (typeof Date !== "undefined" && data instanceof Date) {
        return ZodParsedType.date;
      }
      return ZodParsedType.object;
    default:
      return ZodParsedType.unknown;
  }
};

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
  "invalid_type",
  "invalid_literal",
  "custom",
  "invalid_union",
  "invalid_union_discriminator",
  "invalid_enum_value",
  "unrecognized_keys",
  "invalid_arguments",
  "invalid_return_type",
  "invalid_date",
  "invalid_string",
  "too_small",
  "too_big",
  "invalid_intersection_types",
  "not_multiple_of",
  "not_finite"
]);
var quotelessJson = (obj) => {
  const json = JSON.stringify(obj, null, 2);
  return json.replace(/"([^"]+)":/g, "$1:");
};
var ZodError = class _ZodError extends Error {
  get errors() {
    return this.issues;
  }
  constructor(issues) {
    super();
    this.issues = [];
    this.addIssue = (sub) => {
      this.issues = [...this.issues, sub];
    };
    this.addIssues = (subs = []) => {
      this.issues = [...this.issues, ...subs];
    };
    const actualProto = new.target.prototype;
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(this, actualProto);
    } else {
      this.__proto__ = actualProto;
    }
    this.name = "ZodError";
    this.issues = issues;
  }
  format(_mapper) {
    const mapper = _mapper || function(issue) {
      return issue.message;
    };
    const fieldErrors = { _errors: [] };
    const processError = (error) => {
      for (const issue of error.issues) {
        if (issue.code === "invalid_union") {
          issue.unionErrors.map(processError);
        } else if (issue.code === "invalid_return_type") {
          processError(issue.returnTypeError);
        } else if (issue.code === "invalid_arguments") {
          processError(issue.argumentsError);
        } else if (issue.path.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < issue.path.length) {
            const el = issue.path[i];
            const terminal = i === issue.path.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    };
    processError(this);
    return fieldErrors;
  }
  static assert(value) {
    if (!(value instanceof _ZodError)) {
      throw new Error(`Not a ZodError: ${value}`);
    }
  }
  toString() {
    return this.message;
  }
  get message() {
    return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
  }
  get isEmpty() {
    return this.issues.length === 0;
  }
  flatten(mapper = (issue) => issue.message) {
    const fieldErrors = {};
    const formErrors = [];
    for (const sub of this.issues) {
      if (sub.path.length > 0) {
        const firstEl = sub.path[0];
        fieldErrors[firstEl] = fieldErrors[firstEl] || [];
        fieldErrors[firstEl].push(mapper(sub));
      } else {
        formErrors.push(mapper(sub));
      }
    }
    return { formErrors, fieldErrors };
  }
  get formErrors() {
    return this.flatten();
  }
};
ZodError.create = (issues) => {
  const error = new ZodError(issues);
  return error;
};

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
  let message;
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === ZodParsedType.undefined) {
        message = "Required";
      } else {
        message = `Expected ${issue.expected}, received ${issue.received}`;
      }
      break;
    case ZodIssueCode.invalid_literal:
      message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
      break;
    case ZodIssueCode.unrecognized_keys:
      message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
      break;
    case ZodIssueCode.invalid_union:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_union_discriminator:
      message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
      break;
    case ZodIssueCode.invalid_enum_value:
      message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
      break;
    case ZodIssueCode.invalid_arguments:
      message = `Invalid function arguments`;
      break;
    case ZodIssueCode.invalid_return_type:
      message = `Invalid function return type`;
      break;
    case ZodIssueCode.invalid_date:
      message = `Invalid date`;
      break;
    case ZodIssueCode.invalid_string:
      if (typeof issue.validation === "object") {
        if ("includes" in issue.validation) {
          message = `Invalid input: must include "${issue.validation.includes}"`;
          if (typeof issue.validation.position === "number") {
            message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
          }
        } else if ("startsWith" in issue.validation) {
          message = `Invalid input: must start with "${issue.validation.startsWith}"`;
        } else if ("endsWith" in issue.validation) {
          message = `Invalid input: must end with "${issue.validation.endsWith}"`;
        } else {
          util.assertNever(issue.validation);
        }
      } else if (issue.validation !== "regex") {
        message = `Invalid ${issue.validation}`;
      } else {
        message = "Invalid";
      }
      break;
    case ZodIssueCode.too_small:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "bigint")
        message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.too_big:
      if (issue.type === "array")
        message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
      else if (issue.type === "string")
        message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
      else if (issue.type === "number")
        message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "bigint")
        message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
      else if (issue.type === "date")
        message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
      else
        message = "Invalid input";
      break;
    case ZodIssueCode.custom:
      message = `Invalid input`;
      break;
    case ZodIssueCode.invalid_intersection_types:
      message = `Intersection results could not be merged`;
      break;
    case ZodIssueCode.not_multiple_of:
      message = `Number must be a multiple of ${issue.multipleOf}`;
      break;
    case ZodIssueCode.not_finite:
      message = "Number must be finite";
      break;
    default:
      message = _ctx.defaultError;
      util.assertNever(issue);
  }
  return { message };
};
var en_default = errorMap;

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/errors.js
var overrideErrorMap = en_default;
function setErrorMap(map) {
  overrideErrorMap = map;
}
function getErrorMap() {
  return overrideErrorMap;
}

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
  const { data, path, errorMaps, issueData } = params;
  const fullPath = [...path, ...issueData.path || []];
  const fullIssue = {
    ...issueData,
    path: fullPath
  };
  if (issueData.message !== void 0) {
    return {
      ...issueData,
      path: fullPath,
      message: issueData.message
    };
  }
  let errorMessage = "";
  const maps = errorMaps.filter((m) => !!m).slice().reverse();
  for (const map of maps) {
    errorMessage = map(fullIssue, { data, defaultError: errorMessage }).message;
  }
  return {
    ...issueData,
    path: fullPath,
    message: errorMessage
  };
};
var EMPTY_PATH = [];
function addIssueToContext(ctx, issueData) {
  const overrideMap = getErrorMap();
  const issue = makeIssue({
    issueData,
    data: ctx.data,
    path: ctx.path,
    errorMaps: [
      ctx.common.contextualErrorMap,
      // contextual error map is first priority
      ctx.schemaErrorMap,
      // then schema-bound map if available
      overrideMap,
      // then global override map
      overrideMap === en_default ? void 0 : en_default
      // then global default map
    ].filter((x) => !!x)
  });
  ctx.common.issues.push(issue);
}
var ParseStatus = class _ParseStatus {
  constructor() {
    this.value = "valid";
  }
  dirty() {
    if (this.value === "valid")
      this.value = "dirty";
  }
  abort() {
    if (this.value !== "aborted")
      this.value = "aborted";
  }
  static mergeArray(status, results) {
    const arrayValue = [];
    for (const s of results) {
      if (s.status === "aborted")
        return INVALID;
      if (s.status === "dirty")
        status.dirty();
      arrayValue.push(s.value);
    }
    return { status: status.value, value: arrayValue };
  }
  static async mergeObjectAsync(status, pairs) {
    const syncPairs = [];
    for (const pair of pairs) {
      const key = await pair.key;
      const value = await pair.value;
      syncPairs.push({
        key,
        value
      });
    }
    return _ParseStatus.mergeObjectSync(status, syncPairs);
  }
  static mergeObjectSync(status, pairs) {
    const finalObject = {};
    for (const pair of pairs) {
      const { key, value } = pair;
      if (key.status === "aborted")
        return INVALID;
      if (value.status === "aborted")
        return INVALID;
      if (key.status === "dirty")
        status.dirty();
      if (value.status === "dirty")
        status.dirty();
      if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) {
        finalObject[key.value] = value.value;
      }
    }
    return { status: status.value, value: finalObject };
  }
};
var INVALID = Object.freeze({
  status: "aborted"
});
var DIRTY = (value) => ({ status: "dirty", value });
var OK = (value) => ({ status: "valid", value });
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil2) {
  errorUtil2.errToObj = (message) => typeof message === "string" ? { message } : message || {};
  errorUtil2.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));

// node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
  constructor(parent, value, path, key) {
    this._cachedPath = [];
    this.parent = parent;
    this.data = value;
    this._path = path;
    this._key = key;
  }
  get path() {
    if (!this._cachedPath.length) {
      if (Array.isArray(this._key)) {
        this._cachedPath.push(...this._path, ...this._key);
      } else {
        this._cachedPath.push(...this._path, this._key);
      }
    }
    return this._cachedPath;
  }
};
var handleResult = (ctx, result) => {
  if (isValid(result)) {
    return { success: true, data: result.value };
  } else {
    if (!ctx.common.issues.length) {
      throw new Error("Validation failed but no issues detected.");
    }
    return {
      success: false,
      get error() {
        if (this._error)
          return this._error;
        const error = new ZodError(ctx.common.issues);
        this._error = error;
        return this._error;
      }
    };
  }
};
function processCreateParams(params) {
  if (!params)
    return {};
  const { errorMap: errorMap2, invalid_type_error, required_error, description } = params;
  if (errorMap2 && (invalid_type_error || required_error)) {
    throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
  }
  if (errorMap2)
    return { errorMap: errorMap2, description };
  const customMap = (iss, ctx) => {
    const { message } = params;
    if (iss.code === "invalid_enum_value") {
      return { message: message ?? ctx.defaultError };
    }
    if (typeof ctx.data === "undefined") {
      return { message: message ?? required_error ?? ctx.defaultError };
    }
    if (iss.code !== "invalid_type")
      return { message: ctx.defaultError };
    return { message: message ?? invalid_type_error ?? ctx.defaultError };
  };
  return { errorMap: customMap, description };
}
var ZodType = class {
  get description() {
    return this._def.description;
  }
  _getType(input) {
    return getParsedType(input.data);
  }
  _getOrReturnCtx(input, ctx) {
    return ctx || {
      common: input.parent.common,
      data: input.data,
      parsedType: getParsedType(input.data),
      schemaErrorMap: this._def.errorMap,
      path: input.path,
      parent: input.parent
    };
  }
  _processInputParams(input) {
    return {
      status: new ParseStatus(),
      ctx: {
        common: input.parent.common,
        data: input.data,
        parsedType: getParsedType(input.data),
        schemaErrorMap: this._def.errorMap,
        path: input.path,
        parent: input.parent
      }
    };
  }
  _parseSync(input) {
    const result = this._parse(input);
    if (isAsync(result)) {
      throw new Error("Synchronous parse encountered promise.");
    }
    return result;
  }
  _parseAsync(input) {
    const result = this._parse(input);
    return Promise.resolve(result);
  }
  parse(data, params) {
    const result = this.safeParse(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  safeParse(data, params) {
    const ctx = {
      common: {
        issues: [],
        async: params?.async ?? false,
        contextualErrorMap: params?.errorMap
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const result = this._parseSync({ data, path: ctx.path, parent: ctx });
    return handleResult(ctx, result);
  }
  "~validate"(data) {
    const ctx = {
      common: {
        issues: [],
        async: !!this["~standard"].async
      },
      path: [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    if (!this["~standard"].async) {
      try {
        const result = this._parseSync({ data, path: [], parent: ctx });
        return isValid(result) ? {
          value: result.value
        } : {
          issues: ctx.common.issues
        };
      } catch (err) {
        if (err?.message?.toLowerCase()?.includes("encountered")) {
          this["~standard"].async = true;
        }
        ctx.common = {
          issues: [],
          async: true
        };
      }
    }
    return this._parseAsync({ data, path: [], parent: ctx }).then((result) => isValid(result) ? {
      value: result.value
    } : {
      issues: ctx.common.issues
    });
  }
  async parseAsync(data, params) {
    const result = await this.safeParseAsync(data, params);
    if (result.success)
      return result.data;
    throw result.error;
  }
  async safeParseAsync(data, params) {
    const ctx = {
      common: {
        issues: [],
        contextualErrorMap: params?.errorMap,
        async: true
      },
      path: params?.path || [],
      schemaErrorMap: this._def.errorMap,
      parent: null,
      data,
      parsedType: getParsedType(data)
    };
    const maybeAsyncResult = this._parse({ data, path: ctx.path, parent: ctx });
    const result = await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult));
    return handleResult(ctx, result);
  }
  refine(check, message) {
    const getIssueProperties = (val) => {
      if (typeof message === "string" || typeof message === "undefined") {
        return { message };
      } else if (typeof message === "function") {
        return message(val);
      } else {
        return message;
      }
    };
    return this._refinement((val, ctx) => {
      const result = check(val);
      const setError = () => ctx.addIssue({
        code: ZodIssueCode.custom,
        ...getIssueProperties(val)
      });
      if (typeof Promise !== "undefined" && result instanceof Promise) {
        return result.then((data) => {
          if (!data) {
            setError();
            return false;
          } else {
            return true;
          }
        });
      }
      if (!result) {
        setError();
        return false;
      } else {
        return true;
      }
    });
  }
  refinement(check, refinementData) {
    return this._refinement((val, ctx) => {
      if (!check(val)) {
        ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
        return false;
      } else {
        return true;
      }
    });
  }
  _refinement(refinement) {
    return new ZodEffects({
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "refinement", refinement }
    });
  }
  superRefine(refinement) {
    return this._refinement(refinement);
  }
  constructor(def) {
    this.spa = this.safeParseAsync;
    this._def = def;
    this.parse = this.parse.bind(this);
    this.safeParse = this.safeParse.bind(this);
    this.parseAsync = this.parseAsync.bind(this);
    this.safeParseAsync = this.safeParseAsync.bind(this);
    this.spa = this.spa.bind(this);
    this.refine = this.refine.bind(this);
    this.refinement = this.refinement.bind(this);
    this.superRefine = this.superRefine.bind(this);
    this.optional = this.optional.bind(this);
    this.nullable = this.nullable.bind(this);
    this.nullish = this.nullish.bind(this);
    this.array = this.array.bind(this);
    this.promise = this.promise.bind(this);
    this.or = this.or.bind(this);
    this.and = this.and.bind(this);
    this.transform = this.transform.bind(this);
    this.brand = this.brand.bind(this);
    this.default = this.default.bind(this);
    this.catch = this.catch.bind(this);
    this.describe = this.describe.bind(this);
    this.pipe = this.pipe.bind(this);
    this.readonly = this.readonly.bind(this);
    this.isNullable = this.isNullable.bind(this);
    this.isOptional = this.isOptional.bind(this);
    this["~standard"] = {
      version: 1,
      vendor: "zod",
      validate: (data) => this["~validate"](data)
    };
  }
  optional() {
    return ZodOptional.create(this, this._def);
  }
  nullable() {
    return ZodNullable.create(this, this._def);
  }
  nullish() {
    return this.nullable().optional();
  }
  array() {
    return ZodArray.create(this);
  }
  promise() {
    return ZodPromise.create(this, this._def);
  }
  or(option) {
    return ZodUnion.create([this, option], this._def);
  }
  and(incoming) {
    return ZodIntersection.create(this, incoming, this._def);
  }
  transform(transform) {
    return new ZodEffects({
      ...processCreateParams(this._def),
      schema: this,
      typeName: ZodFirstPartyTypeKind.ZodEffects,
      effect: { type: "transform", transform }
    });
  }
  default(def) {
    const defaultValueFunc = typeof def === "function" ? def : () => def;
    return new ZodDefault({
      ...processCreateParams(this._def),
      innerType: this,
      defaultValue: defaultValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodDefault
    });
  }
  brand() {
    return new ZodBranded({
      typeName: ZodFirstPartyTypeKind.ZodBranded,
      type: this,
      ...processCreateParams(this._def)
    });
  }
  catch(def) {
    const catchValueFunc = typeof def === "function" ? def : () => def;
    return new ZodCatch({
      ...processCreateParams(this._def),
      innerType: this,
      catchValue: catchValueFunc,
      typeName: ZodFirstPartyTypeKind.ZodCatch
    });
  }
  describe(description) {
    const This = this.constructor;
    return new This({
      ...this._def,
      description
    });
  }
  pipe(target) {
    return ZodPipeline.create(this, target);
  }
  readonly() {
    return ZodReadonly.create(this);
  }
  isOptional() {
    return this.safeParse(void 0).success;
  }
  isNullable() {
    return this.safeParse(null).success;
  }
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args2) {
  let secondsRegexSource = `[0-5]\\d`;
  if (args2.precision) {
    secondsRegexSource = `${secondsRegexSource}\\.\\d{${args2.precision}}`;
  } else if (args2.precision == null) {
    secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
  }
  const secondsQuantifier = args2.precision ? "+" : "?";
  return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args2) {
  return new RegExp(`^${timeRegexSource(args2)}$`);
}
function datetimeRegex(args2) {
  let regex = `${dateRegexSource}T${timeRegexSource(args2)}`;
  const opts = [];
  opts.push(args2.local ? `Z?` : `Z`);
  if (args2.offset)
    opts.push(`([+-]\\d{2}:?\\d{2})`);
  regex = `${regex}(${opts.join("|")})`;
  return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
  if ((version === "v4" || !version) && ipv4Regex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6Regex.test(ip)) {
    return true;
  }
  return false;
}
function isValidJWT(jwt, alg) {
  if (!jwtRegex.test(jwt))
    return false;
  try {
    const [header] = jwt.split(".");
    if (!header)
      return false;
    const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
    const decoded = JSON.parse(atob(base64));
    if (typeof decoded !== "object" || decoded === null)
      return false;
    if ("typ" in decoded && decoded?.typ !== "JWT")
      return false;
    if (!decoded.alg)
      return false;
    if (alg && decoded.alg !== alg)
      return false;
    return true;
  } catch {
    return false;
  }
}
function isValidCidr(ip, version) {
  if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) {
    return true;
  }
  if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) {
    return true;
  }
  return false;
}
var ZodString = class _ZodString extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = String(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.string) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.string,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.length < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.length > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "string",
            inclusive: true,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "length") {
        const tooBig = input.data.length > check.value;
        const tooSmall = input.data.length < check.value;
        if (tooBig || tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          if (tooBig) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_big,
              maximum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          } else if (tooSmall) {
            addIssueToContext(ctx, {
              code: ZodIssueCode.too_small,
              minimum: check.value,
              type: "string",
              inclusive: true,
              exact: true,
              message: check.message
            });
          }
          status.dirty();
        }
      } else if (check.kind === "email") {
        if (!emailRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "email",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "emoji") {
        if (!emojiRegex) {
          emojiRegex = new RegExp(_emojiRegex, "u");
        }
        if (!emojiRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "emoji",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "uuid") {
        if (!uuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "uuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "nanoid") {
        if (!nanoidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "nanoid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid") {
        if (!cuidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cuid2") {
        if (!cuid2Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cuid2",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ulid") {
        if (!ulidRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ulid",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "url") {
        try {
          new URL(input.data);
        } catch {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "regex") {
        check.regex.lastIndex = 0;
        const testResult = check.regex.test(input.data);
        if (!testResult) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "regex",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "trim") {
        input.data = input.data.trim();
      } else if (check.kind === "includes") {
        if (!input.data.includes(check.value, check.position)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { includes: check.value, position: check.position },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "toLowerCase") {
        input.data = input.data.toLowerCase();
      } else if (check.kind === "toUpperCase") {
        input.data = input.data.toUpperCase();
      } else if (check.kind === "startsWith") {
        if (!input.data.startsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { startsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "endsWith") {
        if (!input.data.endsWith(check.value)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: { endsWith: check.value },
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "datetime") {
        const regex = datetimeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "datetime",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "date") {
        const regex = dateRegex;
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "date",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "time") {
        const regex = timeRegex(check);
        if (!regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_string,
            validation: "time",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "duration") {
        if (!durationRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "duration",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "ip") {
        if (!isValidIP(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "ip",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "jwt") {
        if (!isValidJWT(input.data, check.alg)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "jwt",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "cidr") {
        if (!isValidCidr(input.data, check.version)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "cidr",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64") {
        if (!base64Regex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "base64url") {
        if (!base64urlRegex.test(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            validation: "base64url",
            code: ZodIssueCode.invalid_string,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _regex(regex, validation, message) {
    return this.refinement((data) => regex.test(data), {
      validation,
      code: ZodIssueCode.invalid_string,
      ...errorUtil.errToObj(message)
    });
  }
  _addCheck(check) {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  email(message) {
    return this._addCheck({ kind: "email", ...errorUtil.errToObj(message) });
  }
  url(message) {
    return this._addCheck({ kind: "url", ...errorUtil.errToObj(message) });
  }
  emoji(message) {
    return this._addCheck({ kind: "emoji", ...errorUtil.errToObj(message) });
  }
  uuid(message) {
    return this._addCheck({ kind: "uuid", ...errorUtil.errToObj(message) });
  }
  nanoid(message) {
    return this._addCheck({ kind: "nanoid", ...errorUtil.errToObj(message) });
  }
  cuid(message) {
    return this._addCheck({ kind: "cuid", ...errorUtil.errToObj(message) });
  }
  cuid2(message) {
    return this._addCheck({ kind: "cuid2", ...errorUtil.errToObj(message) });
  }
  ulid(message) {
    return this._addCheck({ kind: "ulid", ...errorUtil.errToObj(message) });
  }
  base64(message) {
    return this._addCheck({ kind: "base64", ...errorUtil.errToObj(message) });
  }
  base64url(message) {
    return this._addCheck({
      kind: "base64url",
      ...errorUtil.errToObj(message)
    });
  }
  jwt(options) {
    return this._addCheck({ kind: "jwt", ...errorUtil.errToObj(options) });
  }
  ip(options) {
    return this._addCheck({ kind: "ip", ...errorUtil.errToObj(options) });
  }
  cidr(options) {
    return this._addCheck({ kind: "cidr", ...errorUtil.errToObj(options) });
  }
  datetime(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "datetime",
        precision: null,
        offset: false,
        local: false,
        message: options
      });
    }
    return this._addCheck({
      kind: "datetime",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      offset: options?.offset ?? false,
      local: options?.local ?? false,
      ...errorUtil.errToObj(options?.message)
    });
  }
  date(message) {
    return this._addCheck({ kind: "date", message });
  }
  time(options) {
    if (typeof options === "string") {
      return this._addCheck({
        kind: "time",
        precision: null,
        message: options
      });
    }
    return this._addCheck({
      kind: "time",
      precision: typeof options?.precision === "undefined" ? null : options?.precision,
      ...errorUtil.errToObj(options?.message)
    });
  }
  duration(message) {
    return this._addCheck({ kind: "duration", ...errorUtil.errToObj(message) });
  }
  regex(regex, message) {
    return this._addCheck({
      kind: "regex",
      regex,
      ...errorUtil.errToObj(message)
    });
  }
  includes(value, options) {
    return this._addCheck({
      kind: "includes",
      value,
      position: options?.position,
      ...errorUtil.errToObj(options?.message)
    });
  }
  startsWith(value, message) {
    return this._addCheck({
      kind: "startsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  endsWith(value, message) {
    return this._addCheck({
      kind: "endsWith",
      value,
      ...errorUtil.errToObj(message)
    });
  }
  min(minLength, message) {
    return this._addCheck({
      kind: "min",
      value: minLength,
      ...errorUtil.errToObj(message)
    });
  }
  max(maxLength, message) {
    return this._addCheck({
      kind: "max",
      value: maxLength,
      ...errorUtil.errToObj(message)
    });
  }
  length(len, message) {
    return this._addCheck({
      kind: "length",
      value: len,
      ...errorUtil.errToObj(message)
    });
  }
  /**
   * Equivalent to `.min(1)`
   */
  nonempty(message) {
    return this.min(1, errorUtil.errToObj(message));
  }
  trim() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "trim" }]
    });
  }
  toLowerCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toLowerCase" }]
    });
  }
  toUpperCase() {
    return new _ZodString({
      ...this._def,
      checks: [...this._def.checks, { kind: "toUpperCase" }]
    });
  }
  get isDatetime() {
    return !!this._def.checks.find((ch) => ch.kind === "datetime");
  }
  get isDate() {
    return !!this._def.checks.find((ch) => ch.kind === "date");
  }
  get isTime() {
    return !!this._def.checks.find((ch) => ch.kind === "time");
  }
  get isDuration() {
    return !!this._def.checks.find((ch) => ch.kind === "duration");
  }
  get isEmail() {
    return !!this._def.checks.find((ch) => ch.kind === "email");
  }
  get isURL() {
    return !!this._def.checks.find((ch) => ch.kind === "url");
  }
  get isEmoji() {
    return !!this._def.checks.find((ch) => ch.kind === "emoji");
  }
  get isUUID() {
    return !!this._def.checks.find((ch) => ch.kind === "uuid");
  }
  get isNANOID() {
    return !!this._def.checks.find((ch) => ch.kind === "nanoid");
  }
  get isCUID() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid");
  }
  get isCUID2() {
    return !!this._def.checks.find((ch) => ch.kind === "cuid2");
  }
  get isULID() {
    return !!this._def.checks.find((ch) => ch.kind === "ulid");
  }
  get isIP() {
    return !!this._def.checks.find((ch) => ch.kind === "ip");
  }
  get isCIDR() {
    return !!this._def.checks.find((ch) => ch.kind === "cidr");
  }
  get isBase64() {
    return !!this._def.checks.find((ch) => ch.kind === "base64");
  }
  get isBase64url() {
    return !!this._def.checks.find((ch) => ch.kind === "base64url");
  }
  get minLength() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxLength() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodString.create = (params) => {
  return new ZodString({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodString,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
function floatSafeRemainder(val, step) {
  const valDecCount = (val.toString().split(".")[1] || "").length;
  const stepDecCount = (step.toString().split(".")[1] || "").length;
  const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
  const valInt = Number.parseInt(val.toFixed(decCount).replace(".", ""));
  const stepInt = Number.parseInt(step.toFixed(decCount).replace(".", ""));
  return valInt % stepInt / 10 ** decCount;
}
var ZodNumber = class _ZodNumber extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
    this.step = this.multipleOf;
  }
  _parse(input) {
    if (this._def.coerce) {
      input.data = Number(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.number) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.number,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "int") {
        if (!util.isInteger(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.invalid_type,
            expected: "integer",
            received: "float",
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            minimum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            maximum: check.value,
            type: "number",
            inclusive: check.inclusive,
            exact: false,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (floatSafeRemainder(input.data, check.value) !== 0) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "finite") {
        if (!Number.isFinite(input.data)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_finite,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodNumber({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodNumber({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  int(message) {
    return this._addCheck({
      kind: "int",
      message: errorUtil.toString(message)
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: 0,
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  finite(message) {
    return this._addCheck({
      kind: "finite",
      message: errorUtil.toString(message)
    });
  }
  safe(message) {
    return this._addCheck({
      kind: "min",
      inclusive: true,
      value: Number.MIN_SAFE_INTEGER,
      message: errorUtil.toString(message)
    })._addCheck({
      kind: "max",
      inclusive: true,
      value: Number.MAX_SAFE_INTEGER,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
  get isInt() {
    return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
  }
  get isFinite() {
    let max = null;
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") {
        return true;
      } else if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      } else if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return Number.isFinite(min) && Number.isFinite(max);
  }
};
ZodNumber.create = (params) => {
  return new ZodNumber({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodNumber,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodBigInt = class _ZodBigInt extends ZodType {
  constructor() {
    super(...arguments);
    this.min = this.gte;
    this.max = this.lte;
  }
  _parse(input) {
    if (this._def.coerce) {
      try {
        input.data = BigInt(input.data);
      } catch {
        return this._getInvalidInput(input);
      }
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.bigint) {
      return this._getInvalidInput(input);
    }
    let ctx = void 0;
    const status = new ParseStatus();
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        const tooSmall = check.inclusive ? input.data < check.value : input.data <= check.value;
        if (tooSmall) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            type: "bigint",
            minimum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        const tooBig = check.inclusive ? input.data > check.value : input.data >= check.value;
        if (tooBig) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            type: "bigint",
            maximum: check.value,
            inclusive: check.inclusive,
            message: check.message
          });
          status.dirty();
        }
      } else if (check.kind === "multipleOf") {
        if (input.data % check.value !== BigInt(0)) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.not_multiple_of,
            multipleOf: check.value,
            message: check.message
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return { status: status.value, value: input.data };
  }
  _getInvalidInput(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.bigint,
      received: ctx.parsedType
    });
    return INVALID;
  }
  gte(value, message) {
    return this.setLimit("min", value, true, errorUtil.toString(message));
  }
  gt(value, message) {
    return this.setLimit("min", value, false, errorUtil.toString(message));
  }
  lte(value, message) {
    return this.setLimit("max", value, true, errorUtil.toString(message));
  }
  lt(value, message) {
    return this.setLimit("max", value, false, errorUtil.toString(message));
  }
  setLimit(kind, value, inclusive, message) {
    return new _ZodBigInt({
      ...this._def,
      checks: [
        ...this._def.checks,
        {
          kind,
          value,
          inclusive,
          message: errorUtil.toString(message)
        }
      ]
    });
  }
  _addCheck(check) {
    return new _ZodBigInt({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  positive(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  negative(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: false,
      message: errorUtil.toString(message)
    });
  }
  nonpositive(message) {
    return this._addCheck({
      kind: "max",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  nonnegative(message) {
    return this._addCheck({
      kind: "min",
      value: BigInt(0),
      inclusive: true,
      message: errorUtil.toString(message)
    });
  }
  multipleOf(value, message) {
    return this._addCheck({
      kind: "multipleOf",
      value,
      message: errorUtil.toString(message)
    });
  }
  get minValue() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min;
  }
  get maxValue() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max;
  }
};
ZodBigInt.create = (params) => {
  return new ZodBigInt({
    checks: [],
    typeName: ZodFirstPartyTypeKind.ZodBigInt,
    coerce: params?.coerce ?? false,
    ...processCreateParams(params)
  });
};
var ZodBoolean = class extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = Boolean(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.boolean) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.boolean,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodBoolean.create = (params) => {
  return new ZodBoolean({
    typeName: ZodFirstPartyTypeKind.ZodBoolean,
    coerce: params?.coerce || false,
    ...processCreateParams(params)
  });
};
var ZodDate = class _ZodDate extends ZodType {
  _parse(input) {
    if (this._def.coerce) {
      input.data = new Date(input.data);
    }
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.date) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.date,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    if (Number.isNaN(input.data.getTime())) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_date
      });
      return INVALID;
    }
    const status = new ParseStatus();
    let ctx = void 0;
    for (const check of this._def.checks) {
      if (check.kind === "min") {
        if (input.data.getTime() < check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_small,
            message: check.message,
            inclusive: true,
            exact: false,
            minimum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else if (check.kind === "max") {
        if (input.data.getTime() > check.value) {
          ctx = this._getOrReturnCtx(input, ctx);
          addIssueToContext(ctx, {
            code: ZodIssueCode.too_big,
            message: check.message,
            inclusive: true,
            exact: false,
            maximum: check.value,
            type: "date"
          });
          status.dirty();
        }
      } else {
        util.assertNever(check);
      }
    }
    return {
      status: status.value,
      value: new Date(input.data.getTime())
    };
  }
  _addCheck(check) {
    return new _ZodDate({
      ...this._def,
      checks: [...this._def.checks, check]
    });
  }
  min(minDate, message) {
    return this._addCheck({
      kind: "min",
      value: minDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  max(maxDate, message) {
    return this._addCheck({
      kind: "max",
      value: maxDate.getTime(),
      message: errorUtil.toString(message)
    });
  }
  get minDate() {
    let min = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "min") {
        if (min === null || ch.value > min)
          min = ch.value;
      }
    }
    return min != null ? new Date(min) : null;
  }
  get maxDate() {
    let max = null;
    for (const ch of this._def.checks) {
      if (ch.kind === "max") {
        if (max === null || ch.value < max)
          max = ch.value;
      }
    }
    return max != null ? new Date(max) : null;
  }
};
ZodDate.create = (params) => {
  return new ZodDate({
    checks: [],
    coerce: params?.coerce || false,
    typeName: ZodFirstPartyTypeKind.ZodDate,
    ...processCreateParams(params)
  });
};
var ZodSymbol = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.symbol) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.symbol,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodSymbol.create = (params) => {
  return new ZodSymbol({
    typeName: ZodFirstPartyTypeKind.ZodSymbol,
    ...processCreateParams(params)
  });
};
var ZodUndefined = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.undefined,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodUndefined.create = (params) => {
  return new ZodUndefined({
    typeName: ZodFirstPartyTypeKind.ZodUndefined,
    ...processCreateParams(params)
  });
};
var ZodNull = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.null) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.null,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodNull.create = (params) => {
  return new ZodNull({
    typeName: ZodFirstPartyTypeKind.ZodNull,
    ...processCreateParams(params)
  });
};
var ZodAny = class extends ZodType {
  constructor() {
    super(...arguments);
    this._any = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodAny.create = (params) => {
  return new ZodAny({
    typeName: ZodFirstPartyTypeKind.ZodAny,
    ...processCreateParams(params)
  });
};
var ZodUnknown = class extends ZodType {
  constructor() {
    super(...arguments);
    this._unknown = true;
  }
  _parse(input) {
    return OK(input.data);
  }
};
ZodUnknown.create = (params) => {
  return new ZodUnknown({
    typeName: ZodFirstPartyTypeKind.ZodUnknown,
    ...processCreateParams(params)
  });
};
var ZodNever = class extends ZodType {
  _parse(input) {
    const ctx = this._getOrReturnCtx(input);
    addIssueToContext(ctx, {
      code: ZodIssueCode.invalid_type,
      expected: ZodParsedType.never,
      received: ctx.parsedType
    });
    return INVALID;
  }
};
ZodNever.create = (params) => {
  return new ZodNever({
    typeName: ZodFirstPartyTypeKind.ZodNever,
    ...processCreateParams(params)
  });
};
var ZodVoid = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.undefined) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.void,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return OK(input.data);
  }
};
ZodVoid.create = (params) => {
  return new ZodVoid({
    typeName: ZodFirstPartyTypeKind.ZodVoid,
    ...processCreateParams(params)
  });
};
var ZodArray = class _ZodArray extends ZodType {
  _parse(input) {
    const { ctx, status } = this._processInputParams(input);
    const def = this._def;
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (def.exactLength !== null) {
      const tooBig = ctx.data.length > def.exactLength.value;
      const tooSmall = ctx.data.length < def.exactLength.value;
      if (tooBig || tooSmall) {
        addIssueToContext(ctx, {
          code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
          minimum: tooSmall ? def.exactLength.value : void 0,
          maximum: tooBig ? def.exactLength.value : void 0,
          type: "array",
          inclusive: true,
          exact: true,
          message: def.exactLength.message
        });
        status.dirty();
      }
    }
    if (def.minLength !== null) {
      if (ctx.data.length < def.minLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.minLength.message
        });
        status.dirty();
      }
    }
    if (def.maxLength !== null) {
      if (ctx.data.length > def.maxLength.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxLength.value,
          type: "array",
          inclusive: true,
          exact: false,
          message: def.maxLength.message
        });
        status.dirty();
      }
    }
    if (ctx.common.async) {
      return Promise.all([...ctx.data].map((item, i) => {
        return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
      })).then((result2) => {
        return ParseStatus.mergeArray(status, result2);
      });
    }
    const result = [...ctx.data].map((item, i) => {
      return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
    });
    return ParseStatus.mergeArray(status, result);
  }
  get element() {
    return this._def.type;
  }
  min(minLength, message) {
    return new _ZodArray({
      ...this._def,
      minLength: { value: minLength, message: errorUtil.toString(message) }
    });
  }
  max(maxLength, message) {
    return new _ZodArray({
      ...this._def,
      maxLength: { value: maxLength, message: errorUtil.toString(message) }
    });
  }
  length(len, message) {
    return new _ZodArray({
      ...this._def,
      exactLength: { value: len, message: errorUtil.toString(message) }
    });
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodArray.create = (schema, params) => {
  return new ZodArray({
    type: schema,
    minLength: null,
    maxLength: null,
    exactLength: null,
    typeName: ZodFirstPartyTypeKind.ZodArray,
    ...processCreateParams(params)
  });
};
function deepPartialify(schema) {
  if (schema instanceof ZodObject) {
    const newShape = {};
    for (const key in schema.shape) {
      const fieldSchema = schema.shape[key];
      newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
    }
    return new ZodObject({
      ...schema._def,
      shape: () => newShape
    });
  } else if (schema instanceof ZodArray) {
    return new ZodArray({
      ...schema._def,
      type: deepPartialify(schema.element)
    });
  } else if (schema instanceof ZodOptional) {
    return ZodOptional.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodNullable) {
    return ZodNullable.create(deepPartialify(schema.unwrap()));
  } else if (schema instanceof ZodTuple) {
    return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
  } else {
    return schema;
  }
}
var ZodObject = class _ZodObject extends ZodType {
  constructor() {
    super(...arguments);
    this._cached = null;
    this.nonstrict = this.passthrough;
    this.augment = this.extend;
  }
  _getCached() {
    if (this._cached !== null)
      return this._cached;
    const shape = this._def.shape();
    const keys = util.objectKeys(shape);
    this._cached = { shape, keys };
    return this._cached;
  }
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.object) {
      const ctx2 = this._getOrReturnCtx(input);
      addIssueToContext(ctx2, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx2.parsedType
      });
      return INVALID;
    }
    const { status, ctx } = this._processInputParams(input);
    const { shape, keys: shapeKeys } = this._getCached();
    const extraKeys = [];
    if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
      for (const key in ctx.data) {
        if (!shapeKeys.includes(key)) {
          extraKeys.push(key);
        }
      }
    }
    const pairs = [];
    for (const key of shapeKeys) {
      const keyValidator = shape[key];
      const value = ctx.data[key];
      pairs.push({
        key: { status: "valid", value: key },
        value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (this._def.catchall instanceof ZodNever) {
      const unknownKeys = this._def.unknownKeys;
      if (unknownKeys === "passthrough") {
        for (const key of extraKeys) {
          pairs.push({
            key: { status: "valid", value: key },
            value: { status: "valid", value: ctx.data[key] }
          });
        }
      } else if (unknownKeys === "strict") {
        if (extraKeys.length > 0) {
          addIssueToContext(ctx, {
            code: ZodIssueCode.unrecognized_keys,
            keys: extraKeys
          });
          status.dirty();
        }
      } else if (unknownKeys === "strip") {
      } else {
        throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
      }
    } else {
      const catchall = this._def.catchall;
      for (const key of extraKeys) {
        const value = ctx.data[key];
        pairs.push({
          key: { status: "valid", value: key },
          value: catchall._parse(
            new ParseInputLazyPath(ctx, value, ctx.path, key)
            //, ctx.child(key), value, getParsedType(value)
          ),
          alwaysSet: key in ctx.data
        });
      }
    }
    if (ctx.common.async) {
      return Promise.resolve().then(async () => {
        const syncPairs = [];
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          syncPairs.push({
            key,
            value,
            alwaysSet: pair.alwaysSet
          });
        }
        return syncPairs;
      }).then((syncPairs) => {
        return ParseStatus.mergeObjectSync(status, syncPairs);
      });
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get shape() {
    return this._def.shape();
  }
  strict(message) {
    errorUtil.errToObj;
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strict",
      ...message !== void 0 ? {
        errorMap: (issue, ctx) => {
          const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
          if (issue.code === "unrecognized_keys")
            return {
              message: errorUtil.errToObj(message).message ?? defaultError
            };
          return {
            message: defaultError
          };
        }
      } : {}
    });
  }
  strip() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "strip"
    });
  }
  passthrough() {
    return new _ZodObject({
      ...this._def,
      unknownKeys: "passthrough"
    });
  }
  // const AugmentFactory =
  //   <Def extends ZodObjectDef>(def: Def) =>
  //   <Augmentation extends ZodRawShape>(
  //     augmentation: Augmentation
  //   ): ZodObject<
  //     extendShape<ReturnType<Def["shape"]>, Augmentation>,
  //     Def["unknownKeys"],
  //     Def["catchall"]
  //   > => {
  //     return new ZodObject({
  //       ...def,
  //       shape: () => ({
  //         ...def.shape(),
  //         ...augmentation,
  //       }),
  //     }) as any;
  //   };
  extend(augmentation) {
    return new _ZodObject({
      ...this._def,
      shape: () => ({
        ...this._def.shape(),
        ...augmentation
      })
    });
  }
  /**
   * Prior to zod@1.0.12 there was a bug in the
   * inferred type of merged objects. Please
   * upgrade if you are experiencing issues.
   */
  merge(merging) {
    const merged = new _ZodObject({
      unknownKeys: merging._def.unknownKeys,
      catchall: merging._def.catchall,
      shape: () => ({
        ...this._def.shape(),
        ...merging._def.shape()
      }),
      typeName: ZodFirstPartyTypeKind.ZodObject
    });
    return merged;
  }
  // merge<
  //   Incoming extends AnyZodObject,
  //   Augmentation extends Incoming["shape"],
  //   NewOutput extends {
  //     [k in keyof Augmentation | keyof Output]: k extends keyof Augmentation
  //       ? Augmentation[k]["_output"]
  //       : k extends keyof Output
  //       ? Output[k]
  //       : never;
  //   },
  //   NewInput extends {
  //     [k in keyof Augmentation | keyof Input]: k extends keyof Augmentation
  //       ? Augmentation[k]["_input"]
  //       : k extends keyof Input
  //       ? Input[k]
  //       : never;
  //   }
  // >(
  //   merging: Incoming
  // ): ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"],
  //   NewOutput,
  //   NewInput
  // > {
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  setKey(key, schema) {
    return this.augment({ [key]: schema });
  }
  // merge<Incoming extends AnyZodObject>(
  //   merging: Incoming
  // ): //ZodObject<T & Incoming["_shape"], UnknownKeys, Catchall> = (merging) => {
  // ZodObject<
  //   extendShape<T, ReturnType<Incoming["_def"]["shape"]>>,
  //   Incoming["_def"]["unknownKeys"],
  //   Incoming["_def"]["catchall"]
  // > {
  //   // const mergedShape = objectUtil.mergeShapes(
  //   //   this._def.shape(),
  //   //   merging._def.shape()
  //   // );
  //   const merged: any = new ZodObject({
  //     unknownKeys: merging._def.unknownKeys,
  //     catchall: merging._def.catchall,
  //     shape: () =>
  //       objectUtil.mergeShapes(this._def.shape(), merging._def.shape()),
  //     typeName: ZodFirstPartyTypeKind.ZodObject,
  //   }) as any;
  //   return merged;
  // }
  catchall(index) {
    return new _ZodObject({
      ...this._def,
      catchall: index
    });
  }
  pick(mask) {
    const shape = {};
    for (const key of util.objectKeys(mask)) {
      if (mask[key] && this.shape[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  omit(mask) {
    const shape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (!mask[key]) {
        shape[key] = this.shape[key];
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => shape
    });
  }
  /**
   * @deprecated
   */
  deepPartial() {
    return deepPartialify(this);
  }
  partial(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      const fieldSchema = this.shape[key];
      if (mask && !mask[key]) {
        newShape[key] = fieldSchema;
      } else {
        newShape[key] = fieldSchema.optional();
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  required(mask) {
    const newShape = {};
    for (const key of util.objectKeys(this.shape)) {
      if (mask && !mask[key]) {
        newShape[key] = this.shape[key];
      } else {
        const fieldSchema = this.shape[key];
        let newField = fieldSchema;
        while (newField instanceof ZodOptional) {
          newField = newField._def.innerType;
        }
        newShape[key] = newField;
      }
    }
    return new _ZodObject({
      ...this._def,
      shape: () => newShape
    });
  }
  keyof() {
    return createZodEnum(util.objectKeys(this.shape));
  }
};
ZodObject.create = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.strictCreate = (shape, params) => {
  return new ZodObject({
    shape: () => shape,
    unknownKeys: "strict",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
ZodObject.lazycreate = (shape, params) => {
  return new ZodObject({
    shape,
    unknownKeys: "strip",
    catchall: ZodNever.create(),
    typeName: ZodFirstPartyTypeKind.ZodObject,
    ...processCreateParams(params)
  });
};
var ZodUnion = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const options = this._def.options;
    function handleResults(results) {
      for (const result of results) {
        if (result.result.status === "valid") {
          return result.result;
        }
      }
      for (const result of results) {
        if (result.result.status === "dirty") {
          ctx.common.issues.push(...result.ctx.common.issues);
          return result.result;
        }
      }
      const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return Promise.all(options.map(async (option) => {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        return {
          result: await option._parseAsync({
            data: ctx.data,
            path: ctx.path,
            parent: childCtx
          }),
          ctx: childCtx
        };
      })).then(handleResults);
    } else {
      let dirty = void 0;
      const issues = [];
      for (const option of options) {
        const childCtx = {
          ...ctx,
          common: {
            ...ctx.common,
            issues: []
          },
          parent: null
        };
        const result = option._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: childCtx
        });
        if (result.status === "valid") {
          return result;
        } else if (result.status === "dirty" && !dirty) {
          dirty = { result, ctx: childCtx };
        }
        if (childCtx.common.issues.length) {
          issues.push(childCtx.common.issues);
        }
      }
      if (dirty) {
        ctx.common.issues.push(...dirty.ctx.common.issues);
        return dirty.result;
      }
      const unionErrors = issues.map((issues2) => new ZodError(issues2));
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union,
        unionErrors
      });
      return INVALID;
    }
  }
  get options() {
    return this._def.options;
  }
};
ZodUnion.create = (types, params) => {
  return new ZodUnion({
    options: types,
    typeName: ZodFirstPartyTypeKind.ZodUnion,
    ...processCreateParams(params)
  });
};
var getDiscriminator = (type) => {
  if (type instanceof ZodLazy) {
    return getDiscriminator(type.schema);
  } else if (type instanceof ZodEffects) {
    return getDiscriminator(type.innerType());
  } else if (type instanceof ZodLiteral) {
    return [type.value];
  } else if (type instanceof ZodEnum) {
    return type.options;
  } else if (type instanceof ZodNativeEnum) {
    return util.objectValues(type.enum);
  } else if (type instanceof ZodDefault) {
    return getDiscriminator(type._def.innerType);
  } else if (type instanceof ZodUndefined) {
    return [void 0];
  } else if (type instanceof ZodNull) {
    return [null];
  } else if (type instanceof ZodOptional) {
    return [void 0, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodNullable) {
    return [null, ...getDiscriminator(type.unwrap())];
  } else if (type instanceof ZodBranded) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodReadonly) {
    return getDiscriminator(type.unwrap());
  } else if (type instanceof ZodCatch) {
    return getDiscriminator(type._def.innerType);
  } else {
    return [];
  }
};
var ZodDiscriminatedUnion = class _ZodDiscriminatedUnion extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const discriminator = this.discriminator;
    const discriminatorValue = ctx.data[discriminator];
    const option = this.optionsMap.get(discriminatorValue);
    if (!option) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_union_discriminator,
        options: Array.from(this.optionsMap.keys()),
        path: [discriminator]
      });
      return INVALID;
    }
    if (ctx.common.async) {
      return option._parseAsync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    } else {
      return option._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
    }
  }
  get discriminator() {
    return this._def.discriminator;
  }
  get options() {
    return this._def.options;
  }
  get optionsMap() {
    return this._def.optionsMap;
  }
  /**
   * The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
   * However, it only allows a union of objects, all of which need to share a discriminator property. This property must
   * have a different value for each object in the union.
   * @param discriminator the name of the discriminator property
   * @param types an array of object schemas
   * @param params
   */
  static create(discriminator, options, params) {
    const optionsMap = /* @__PURE__ */ new Map();
    for (const type of options) {
      const discriminatorValues = getDiscriminator(type.shape[discriminator]);
      if (!discriminatorValues.length) {
        throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
      }
      for (const value of discriminatorValues) {
        if (optionsMap.has(value)) {
          throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
        }
        optionsMap.set(value, type);
      }
    }
    return new _ZodDiscriminatedUnion({
      typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
      discriminator,
      options,
      optionsMap,
      ...processCreateParams(params)
    });
  }
};
function mergeValues(a, b) {
  const aType = getParsedType(a);
  const bType = getParsedType(b);
  if (a === b) {
    return { valid: true, data: a };
  } else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
    const bKeys = util.objectKeys(b);
    const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  } else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
    if (a.length !== b.length) {
      return { valid: false };
    }
    const newArray = [];
    for (let index = 0; index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return { valid: false };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  } else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) {
    return { valid: true, data: a };
  } else {
    return { valid: false };
  }
}
var ZodIntersection = class extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const handleParsed = (parsedLeft, parsedRight) => {
      if (isAborted(parsedLeft) || isAborted(parsedRight)) {
        return INVALID;
      }
      const merged = mergeValues(parsedLeft.value, parsedRight.value);
      if (!merged.valid) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.invalid_intersection_types
        });
        return INVALID;
      }
      if (isDirty(parsedLeft) || isDirty(parsedRight)) {
        status.dirty();
      }
      return { status: status.value, value: merged.data };
    };
    if (ctx.common.async) {
      return Promise.all([
        this._def.left._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        }),
        this._def.right._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        })
      ]).then(([left, right]) => handleParsed(left, right));
    } else {
      return handleParsed(this._def.left._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }), this._def.right._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      }));
    }
  }
};
ZodIntersection.create = (left, right, params) => {
  return new ZodIntersection({
    left,
    right,
    typeName: ZodFirstPartyTypeKind.ZodIntersection,
    ...processCreateParams(params)
  });
};
var ZodTuple = class _ZodTuple extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.array) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.array,
        received: ctx.parsedType
      });
      return INVALID;
    }
    if (ctx.data.length < this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_small,
        minimum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      return INVALID;
    }
    const rest = this._def.rest;
    if (!rest && ctx.data.length > this._def.items.length) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.too_big,
        maximum: this._def.items.length,
        inclusive: true,
        exact: false,
        type: "array"
      });
      status.dirty();
    }
    const items = [...ctx.data].map((item, itemIndex) => {
      const schema = this._def.items[itemIndex] || this._def.rest;
      if (!schema)
        return null;
      return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
    }).filter((x) => !!x);
    if (ctx.common.async) {
      return Promise.all(items).then((results) => {
        return ParseStatus.mergeArray(status, results);
      });
    } else {
      return ParseStatus.mergeArray(status, items);
    }
  }
  get items() {
    return this._def.items;
  }
  rest(rest) {
    return new _ZodTuple({
      ...this._def,
      rest
    });
  }
};
ZodTuple.create = (schemas, params) => {
  if (!Array.isArray(schemas)) {
    throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
  }
  return new ZodTuple({
    items: schemas,
    typeName: ZodFirstPartyTypeKind.ZodTuple,
    rest: null,
    ...processCreateParams(params)
  });
};
var ZodRecord = class _ZodRecord extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.object) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.object,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const pairs = [];
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    for (const key in ctx.data) {
      pairs.push({
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
        value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
        alwaysSet: key in ctx.data
      });
    }
    if (ctx.common.async) {
      return ParseStatus.mergeObjectAsync(status, pairs);
    } else {
      return ParseStatus.mergeObjectSync(status, pairs);
    }
  }
  get element() {
    return this._def.valueType;
  }
  static create(first, second, third) {
    if (second instanceof ZodType) {
      return new _ZodRecord({
        keyType: first,
        valueType: second,
        typeName: ZodFirstPartyTypeKind.ZodRecord,
        ...processCreateParams(third)
      });
    }
    return new _ZodRecord({
      keyType: ZodString.create(),
      valueType: first,
      typeName: ZodFirstPartyTypeKind.ZodRecord,
      ...processCreateParams(second)
    });
  }
};
var ZodMap = class extends ZodType {
  get keySchema() {
    return this._def.keyType;
  }
  get valueSchema() {
    return this._def.valueType;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.map) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.map,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const keyType = this._def.keyType;
    const valueType = this._def.valueType;
    const pairs = [...ctx.data.entries()].map(([key, value], index) => {
      return {
        key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
        value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
      };
    });
    if (ctx.common.async) {
      const finalMap = /* @__PURE__ */ new Map();
      return Promise.resolve().then(async () => {
        for (const pair of pairs) {
          const key = await pair.key;
          const value = await pair.value;
          if (key.status === "aborted" || value.status === "aborted") {
            return INVALID;
          }
          if (key.status === "dirty" || value.status === "dirty") {
            status.dirty();
          }
          finalMap.set(key.value, value.value);
        }
        return { status: status.value, value: finalMap };
      });
    } else {
      const finalMap = /* @__PURE__ */ new Map();
      for (const pair of pairs) {
        const key = pair.key;
        const value = pair.value;
        if (key.status === "aborted" || value.status === "aborted") {
          return INVALID;
        }
        if (key.status === "dirty" || value.status === "dirty") {
          status.dirty();
        }
        finalMap.set(key.value, value.value);
      }
      return { status: status.value, value: finalMap };
    }
  }
};
ZodMap.create = (keyType, valueType, params) => {
  return new ZodMap({
    valueType,
    keyType,
    typeName: ZodFirstPartyTypeKind.ZodMap,
    ...processCreateParams(params)
  });
};
var ZodSet = class _ZodSet extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.set) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.set,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const def = this._def;
    if (def.minSize !== null) {
      if (ctx.data.size < def.minSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_small,
          minimum: def.minSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.minSize.message
        });
        status.dirty();
      }
    }
    if (def.maxSize !== null) {
      if (ctx.data.size > def.maxSize.value) {
        addIssueToContext(ctx, {
          code: ZodIssueCode.too_big,
          maximum: def.maxSize.value,
          type: "set",
          inclusive: true,
          exact: false,
          message: def.maxSize.message
        });
        status.dirty();
      }
    }
    const valueType = this._def.valueType;
    function finalizeSet(elements2) {
      const parsedSet = /* @__PURE__ */ new Set();
      for (const element of elements2) {
        if (element.status === "aborted")
          return INVALID;
        if (element.status === "dirty")
          status.dirty();
        parsedSet.add(element.value);
      }
      return { status: status.value, value: parsedSet };
    }
    const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
    if (ctx.common.async) {
      return Promise.all(elements).then((elements2) => finalizeSet(elements2));
    } else {
      return finalizeSet(elements);
    }
  }
  min(minSize, message) {
    return new _ZodSet({
      ...this._def,
      minSize: { value: minSize, message: errorUtil.toString(message) }
    });
  }
  max(maxSize, message) {
    return new _ZodSet({
      ...this._def,
      maxSize: { value: maxSize, message: errorUtil.toString(message) }
    });
  }
  size(size, message) {
    return this.min(size, message).max(size, message);
  }
  nonempty(message) {
    return this.min(1, message);
  }
};
ZodSet.create = (valueType, params) => {
  return new ZodSet({
    valueType,
    minSize: null,
    maxSize: null,
    typeName: ZodFirstPartyTypeKind.ZodSet,
    ...processCreateParams(params)
  });
};
var ZodFunction = class _ZodFunction extends ZodType {
  constructor() {
    super(...arguments);
    this.validate = this.implement;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.function) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.function,
        received: ctx.parsedType
      });
      return INVALID;
    }
    function makeArgsIssue(args2, error) {
      return makeIssue({
        data: args2,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_arguments,
          argumentsError: error
        }
      });
    }
    function makeReturnsIssue(returns, error) {
      return makeIssue({
        data: returns,
        path: ctx.path,
        errorMaps: [ctx.common.contextualErrorMap, ctx.schemaErrorMap, getErrorMap(), en_default].filter((x) => !!x),
        issueData: {
          code: ZodIssueCode.invalid_return_type,
          returnTypeError: error
        }
      });
    }
    const params = { errorMap: ctx.common.contextualErrorMap };
    const fn = ctx.data;
    if (this._def.returns instanceof ZodPromise) {
      const me = this;
      return OK(async function(...args2) {
        const error = new ZodError([]);
        const parsedArgs = await me._def.args.parseAsync(args2, params).catch((e) => {
          error.addIssue(makeArgsIssue(args2, e));
          throw error;
        });
        const result = await Reflect.apply(fn, this, parsedArgs);
        const parsedReturns = await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
          error.addIssue(makeReturnsIssue(result, e));
          throw error;
        });
        return parsedReturns;
      });
    } else {
      const me = this;
      return OK(function(...args2) {
        const parsedArgs = me._def.args.safeParse(args2, params);
        if (!parsedArgs.success) {
          throw new ZodError([makeArgsIssue(args2, parsedArgs.error)]);
        }
        const result = Reflect.apply(fn, this, parsedArgs.data);
        const parsedReturns = me._def.returns.safeParse(result, params);
        if (!parsedReturns.success) {
          throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
        }
        return parsedReturns.data;
      });
    }
  }
  parameters() {
    return this._def.args;
  }
  returnType() {
    return this._def.returns;
  }
  args(...items) {
    return new _ZodFunction({
      ...this._def,
      args: ZodTuple.create(items).rest(ZodUnknown.create())
    });
  }
  returns(returnType) {
    return new _ZodFunction({
      ...this._def,
      returns: returnType
    });
  }
  implement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  strictImplement(func) {
    const validatedFunc = this.parse(func);
    return validatedFunc;
  }
  static create(args2, returns, params) {
    return new _ZodFunction({
      args: args2 ? args2 : ZodTuple.create([]).rest(ZodUnknown.create()),
      returns: returns || ZodUnknown.create(),
      typeName: ZodFirstPartyTypeKind.ZodFunction,
      ...processCreateParams(params)
    });
  }
};
var ZodLazy = class extends ZodType {
  get schema() {
    return this._def.getter();
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const lazySchema = this._def.getter();
    return lazySchema._parse({ data: ctx.data, path: ctx.path, parent: ctx });
  }
};
ZodLazy.create = (getter, params) => {
  return new ZodLazy({
    getter,
    typeName: ZodFirstPartyTypeKind.ZodLazy,
    ...processCreateParams(params)
  });
};
var ZodLiteral = class extends ZodType {
  _parse(input) {
    if (input.data !== this._def.value) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_literal,
        expected: this._def.value
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
  get value() {
    return this._def.value;
  }
};
ZodLiteral.create = (value, params) => {
  return new ZodLiteral({
    value,
    typeName: ZodFirstPartyTypeKind.ZodLiteral,
    ...processCreateParams(params)
  });
};
function createZodEnum(values, params) {
  return new ZodEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodEnum,
    ...processCreateParams(params)
  });
}
var ZodEnum = class _ZodEnum extends ZodType {
  _parse(input) {
    if (typeof input.data !== "string") {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(this._def.values);
    }
    if (!this._cache.has(input.data)) {
      const ctx = this._getOrReturnCtx(input);
      const expectedValues = this._def.values;
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get options() {
    return this._def.values;
  }
  get enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Values() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  get Enum() {
    const enumValues = {};
    for (const val of this._def.values) {
      enumValues[val] = val;
    }
    return enumValues;
  }
  extract(values, newDef = this._def) {
    return _ZodEnum.create(values, {
      ...this._def,
      ...newDef
    });
  }
  exclude(values, newDef = this._def) {
    return _ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
      ...this._def,
      ...newDef
    });
  }
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
  _parse(input) {
    const nativeEnumValues = util.getValidEnumValues(this._def.values);
    const ctx = this._getOrReturnCtx(input);
    if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        expected: util.joinValues(expectedValues),
        received: ctx.parsedType,
        code: ZodIssueCode.invalid_type
      });
      return INVALID;
    }
    if (!this._cache) {
      this._cache = new Set(util.getValidEnumValues(this._def.values));
    }
    if (!this._cache.has(input.data)) {
      const expectedValues = util.objectValues(nativeEnumValues);
      addIssueToContext(ctx, {
        received: ctx.data,
        code: ZodIssueCode.invalid_enum_value,
        options: expectedValues
      });
      return INVALID;
    }
    return OK(input.data);
  }
  get enum() {
    return this._def.values;
  }
};
ZodNativeEnum.create = (values, params) => {
  return new ZodNativeEnum({
    values,
    typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
    ...processCreateParams(params)
  });
};
var ZodPromise = class extends ZodType {
  unwrap() {
    return this._def.type;
  }
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.promise,
        received: ctx.parsedType
      });
      return INVALID;
    }
    const promisified = ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data);
    return OK(promisified.then((data) => {
      return this._def.type.parseAsync(data, {
        path: ctx.path,
        errorMap: ctx.common.contextualErrorMap
      });
    }));
  }
};
ZodPromise.create = (schema, params) => {
  return new ZodPromise({
    type: schema,
    typeName: ZodFirstPartyTypeKind.ZodPromise,
    ...processCreateParams(params)
  });
};
var ZodEffects = class extends ZodType {
  innerType() {
    return this._def.schema;
  }
  sourceType() {
    return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
  }
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    const effect = this._def.effect || null;
    const checkCtx = {
      addIssue: (arg) => {
        addIssueToContext(ctx, arg);
        if (arg.fatal) {
          status.abort();
        } else {
          status.dirty();
        }
      },
      get path() {
        return ctx.path;
      }
    };
    checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
    if (effect.type === "preprocess") {
      const processed = effect.transform(ctx.data, checkCtx);
      if (ctx.common.async) {
        return Promise.resolve(processed).then(async (processed2) => {
          if (status.value === "aborted")
            return INVALID;
          const result = await this._def.schema._parseAsync({
            data: processed2,
            path: ctx.path,
            parent: ctx
          });
          if (result.status === "aborted")
            return INVALID;
          if (result.status === "dirty")
            return DIRTY(result.value);
          if (status.value === "dirty")
            return DIRTY(result.value);
          return result;
        });
      } else {
        if (status.value === "aborted")
          return INVALID;
        const result = this._def.schema._parseSync({
          data: processed,
          path: ctx.path,
          parent: ctx
        });
        if (result.status === "aborted")
          return INVALID;
        if (result.status === "dirty")
          return DIRTY(result.value);
        if (status.value === "dirty")
          return DIRTY(result.value);
        return result;
      }
    }
    if (effect.type === "refinement") {
      const executeRefinement = (acc) => {
        const result = effect.refinement(acc, checkCtx);
        if (ctx.common.async) {
          return Promise.resolve(result);
        }
        if (result instanceof Promise) {
          throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
        }
        return acc;
      };
      if (ctx.common.async === false) {
        const inner = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inner.status === "aborted")
          return INVALID;
        if (inner.status === "dirty")
          status.dirty();
        executeRefinement(inner.value);
        return { status: status.value, value: inner.value };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((inner) => {
          if (inner.status === "aborted")
            return INVALID;
          if (inner.status === "dirty")
            status.dirty();
          return executeRefinement(inner.value).then(() => {
            return { status: status.value, value: inner.value };
          });
        });
      }
    }
    if (effect.type === "transform") {
      if (ctx.common.async === false) {
        const base = this._def.schema._parseSync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (!isValid(base))
          return INVALID;
        const result = effect.transform(base.value, checkCtx);
        if (result instanceof Promise) {
          throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
        }
        return { status: status.value, value: result };
      } else {
        return this._def.schema._parseAsync({ data: ctx.data, path: ctx.path, parent: ctx }).then((base) => {
          if (!isValid(base))
            return INVALID;
          return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
            status: status.value,
            value: result
          }));
        });
      }
    }
    util.assertNever(effect);
  }
};
ZodEffects.create = (schema, effect, params) => {
  return new ZodEffects({
    schema,
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    effect,
    ...processCreateParams(params)
  });
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
  return new ZodEffects({
    schema,
    effect: { type: "preprocess", transform: preprocess },
    typeName: ZodFirstPartyTypeKind.ZodEffects,
    ...processCreateParams(params)
  });
};
var ZodOptional = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.undefined) {
      return OK(void 0);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodOptional.create = (type, params) => {
  return new ZodOptional({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodOptional,
    ...processCreateParams(params)
  });
};
var ZodNullable = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType === ZodParsedType.null) {
      return OK(null);
    }
    return this._def.innerType._parse(input);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodNullable.create = (type, params) => {
  return new ZodNullable({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodNullable,
    ...processCreateParams(params)
  });
};
var ZodDefault = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    let data = ctx.data;
    if (ctx.parsedType === ZodParsedType.undefined) {
      data = this._def.defaultValue();
    }
    return this._def.innerType._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  removeDefault() {
    return this._def.innerType;
  }
};
ZodDefault.create = (type, params) => {
  return new ZodDefault({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodDefault,
    defaultValue: typeof params.default === "function" ? params.default : () => params.default,
    ...processCreateParams(params)
  });
};
var ZodCatch = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const newCtx = {
      ...ctx,
      common: {
        ...ctx.common,
        issues: []
      }
    };
    const result = this._def.innerType._parse({
      data: newCtx.data,
      path: newCtx.path,
      parent: {
        ...newCtx
      }
    });
    if (isAsync(result)) {
      return result.then((result2) => {
        return {
          status: "valid",
          value: result2.status === "valid" ? result2.value : this._def.catchValue({
            get error() {
              return new ZodError(newCtx.common.issues);
            },
            input: newCtx.data
          })
        };
      });
    } else {
      return {
        status: "valid",
        value: result.status === "valid" ? result.value : this._def.catchValue({
          get error() {
            return new ZodError(newCtx.common.issues);
          },
          input: newCtx.data
        })
      };
    }
  }
  removeCatch() {
    return this._def.innerType;
  }
};
ZodCatch.create = (type, params) => {
  return new ZodCatch({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodCatch,
    catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
    ...processCreateParams(params)
  });
};
var ZodNaN = class extends ZodType {
  _parse(input) {
    const parsedType = this._getType(input);
    if (parsedType !== ZodParsedType.nan) {
      const ctx = this._getOrReturnCtx(input);
      addIssueToContext(ctx, {
        code: ZodIssueCode.invalid_type,
        expected: ZodParsedType.nan,
        received: ctx.parsedType
      });
      return INVALID;
    }
    return { status: "valid", value: input.data };
  }
};
ZodNaN.create = (params) => {
  return new ZodNaN({
    typeName: ZodFirstPartyTypeKind.ZodNaN,
    ...processCreateParams(params)
  });
};
var BRAND = /* @__PURE__ */ Symbol("zod_brand");
var ZodBranded = class extends ZodType {
  _parse(input) {
    const { ctx } = this._processInputParams(input);
    const data = ctx.data;
    return this._def.type._parse({
      data,
      path: ctx.path,
      parent: ctx
    });
  }
  unwrap() {
    return this._def.type;
  }
};
var ZodPipeline = class _ZodPipeline extends ZodType {
  _parse(input) {
    const { status, ctx } = this._processInputParams(input);
    if (ctx.common.async) {
      const handleAsync = async () => {
        const inResult = await this._def.in._parseAsync({
          data: ctx.data,
          path: ctx.path,
          parent: ctx
        });
        if (inResult.status === "aborted")
          return INVALID;
        if (inResult.status === "dirty") {
          status.dirty();
          return DIRTY(inResult.value);
        } else {
          return this._def.out._parseAsync({
            data: inResult.value,
            path: ctx.path,
            parent: ctx
          });
        }
      };
      return handleAsync();
    } else {
      const inResult = this._def.in._parseSync({
        data: ctx.data,
        path: ctx.path,
        parent: ctx
      });
      if (inResult.status === "aborted")
        return INVALID;
      if (inResult.status === "dirty") {
        status.dirty();
        return {
          status: "dirty",
          value: inResult.value
        };
      } else {
        return this._def.out._parseSync({
          data: inResult.value,
          path: ctx.path,
          parent: ctx
        });
      }
    }
  }
  static create(a, b) {
    return new _ZodPipeline({
      in: a,
      out: b,
      typeName: ZodFirstPartyTypeKind.ZodPipeline
    });
  }
};
var ZodReadonly = class extends ZodType {
  _parse(input) {
    const result = this._def.innerType._parse(input);
    const freeze = (data) => {
      if (isValid(data)) {
        data.value = Object.freeze(data.value);
      }
      return data;
    };
    return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
  }
  unwrap() {
    return this._def.innerType;
  }
};
ZodReadonly.create = (type, params) => {
  return new ZodReadonly({
    innerType: type,
    typeName: ZodFirstPartyTypeKind.ZodReadonly,
    ...processCreateParams(params)
  });
};
function cleanParams(params, data) {
  const p = typeof params === "function" ? params(data) : typeof params === "string" ? { message: params } : params;
  const p2 = typeof p === "string" ? { message: p } : p;
  return p2;
}
function custom(check, _params = {}, fatal) {
  if (check)
    return ZodAny.create().superRefine((data, ctx) => {
      const r = check(data);
      if (r instanceof Promise) {
        return r.then((r2) => {
          if (!r2) {
            const params = cleanParams(_params, data);
            const _fatal = params.fatal ?? fatal ?? true;
            ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
          }
        });
      }
      if (!r) {
        const params = cleanParams(_params, data);
        const _fatal = params.fatal ?? fatal ?? true;
        ctx.addIssue({ code: "custom", ...params, fatal: _fatal });
      }
      return;
    });
  return ZodAny.create();
}
var late = {
  object: ZodObject.lazycreate
};
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind2) {
  ZodFirstPartyTypeKind2["ZodString"] = "ZodString";
  ZodFirstPartyTypeKind2["ZodNumber"] = "ZodNumber";
  ZodFirstPartyTypeKind2["ZodNaN"] = "ZodNaN";
  ZodFirstPartyTypeKind2["ZodBigInt"] = "ZodBigInt";
  ZodFirstPartyTypeKind2["ZodBoolean"] = "ZodBoolean";
  ZodFirstPartyTypeKind2["ZodDate"] = "ZodDate";
  ZodFirstPartyTypeKind2["ZodSymbol"] = "ZodSymbol";
  ZodFirstPartyTypeKind2["ZodUndefined"] = "ZodUndefined";
  ZodFirstPartyTypeKind2["ZodNull"] = "ZodNull";
  ZodFirstPartyTypeKind2["ZodAny"] = "ZodAny";
  ZodFirstPartyTypeKind2["ZodUnknown"] = "ZodUnknown";
  ZodFirstPartyTypeKind2["ZodNever"] = "ZodNever";
  ZodFirstPartyTypeKind2["ZodVoid"] = "ZodVoid";
  ZodFirstPartyTypeKind2["ZodArray"] = "ZodArray";
  ZodFirstPartyTypeKind2["ZodObject"] = "ZodObject";
  ZodFirstPartyTypeKind2["ZodUnion"] = "ZodUnion";
  ZodFirstPartyTypeKind2["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
  ZodFirstPartyTypeKind2["ZodIntersection"] = "ZodIntersection";
  ZodFirstPartyTypeKind2["ZodTuple"] = "ZodTuple";
  ZodFirstPartyTypeKind2["ZodRecord"] = "ZodRecord";
  ZodFirstPartyTypeKind2["ZodMap"] = "ZodMap";
  ZodFirstPartyTypeKind2["ZodSet"] = "ZodSet";
  ZodFirstPartyTypeKind2["ZodFunction"] = "ZodFunction";
  ZodFirstPartyTypeKind2["ZodLazy"] = "ZodLazy";
  ZodFirstPartyTypeKind2["ZodLiteral"] = "ZodLiteral";
  ZodFirstPartyTypeKind2["ZodEnum"] = "ZodEnum";
  ZodFirstPartyTypeKind2["ZodEffects"] = "ZodEffects";
  ZodFirstPartyTypeKind2["ZodNativeEnum"] = "ZodNativeEnum";
  ZodFirstPartyTypeKind2["ZodOptional"] = "ZodOptional";
  ZodFirstPartyTypeKind2["ZodNullable"] = "ZodNullable";
  ZodFirstPartyTypeKind2["ZodDefault"] = "ZodDefault";
  ZodFirstPartyTypeKind2["ZodCatch"] = "ZodCatch";
  ZodFirstPartyTypeKind2["ZodPromise"] = "ZodPromise";
  ZodFirstPartyTypeKind2["ZodBranded"] = "ZodBranded";
  ZodFirstPartyTypeKind2["ZodPipeline"] = "ZodPipeline";
  ZodFirstPartyTypeKind2["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var instanceOfType = (cls, params = {
  message: `Input not instance of ${cls.name}`
}) => custom((data) => data instanceof cls, params);
var stringType = ZodString.create;
var numberType = ZodNumber.create;
var nanType = ZodNaN.create;
var bigIntType = ZodBigInt.create;
var booleanType = ZodBoolean.create;
var dateType = ZodDate.create;
var symbolType = ZodSymbol.create;
var undefinedType = ZodUndefined.create;
var nullType = ZodNull.create;
var anyType = ZodAny.create;
var unknownType = ZodUnknown.create;
var neverType = ZodNever.create;
var voidType = ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
var strictObjectType = ZodObject.strictCreate;
var unionType = ZodUnion.create;
var discriminatedUnionType = ZodDiscriminatedUnion.create;
var intersectionType = ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
var mapType = ZodMap.create;
var setType = ZodSet.create;
var functionType = ZodFunction.create;
var lazyType = ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
var nativeEnumType = ZodNativeEnum.create;
var promiseType = ZodPromise.create;
var effectsType = ZodEffects.create;
var optionalType = ZodOptional.create;
var nullableType = ZodNullable.create;
var preprocessType = ZodEffects.createWithPreprocess;
var pipelineType = ZodPipeline.create;
var ostring = () => stringType().optional();
var onumber = () => numberType().optional();
var oboolean = () => booleanType().optional();
var coerce = {
  string: ((arg) => ZodString.create({ ...arg, coerce: true })),
  number: ((arg) => ZodNumber.create({ ...arg, coerce: true })),
  boolean: ((arg) => ZodBoolean.create({
    ...arg,
    coerce: true
  })),
  bigint: ((arg) => ZodBigInt.create({ ...arg, coerce: true })),
  date: ((arg) => ZodDate.create({ ...arg, coerce: true }))
};
var NEVER = INVALID;

// packages/schema/dist/enums.js
var CardKind = external_exports.enum(["fix", "migrate", "recipe", "algo", "pkg", "gotcha"]);
var CardStatus = external_exports.enum([
  "candidate",
  "published",
  "private",
  "stale",
  "quarantined",
  "archived",
  "superseded"
]);
var SolutionStatus = external_exports.enum(["active", "deprecated", "quarantined"]);
var OutcomeKind = external_exports.enum([
  "injected",
  "applied",
  "succeeded",
  "failed",
  "wrong",
  "flagged"
]);
var CaptureMode = external_exports.enum(["auto", "ask", "off"]);
var CardScope = external_exports.enum(["public", "org"]);
var ProvenanceSource = external_exports.enum(["seed", "contrib", "vendor", "synthetic"]);

// packages/schema/dist/predicate.js
var DepFact = external_exports.object({
  name: external_exports.string(),
  range: external_exports.string()
});
var RuntimeFact = external_exports.object({
  name: external_exports.string(),
  range: external_exports.string()
});
var ImageFact = external_exports.object({
  name: external_exports.string(),
  range: external_exports.string()
});
var FileFact = external_exports.object({
  glob: external_exports.string()
});
var ConfigFact = external_exports.object({
  file: external_exports.string(),
  path: external_exports.string(),
  equals: external_exports.union([external_exports.string(), external_exports.boolean(), external_exports.number()])
});
var OsFact = external_exports.array(external_exports.string());
var FactCheck = external_exports.union([
  external_exports.object({ dep: DepFact }),
  external_exports.object({ runtime: RuntimeFact }),
  external_exports.object({ image: ImageFact }),
  external_exports.object({ file: FileFact }),
  external_exports.object({ config: ConfigFact }),
  external_exports.object({ os: OsFact })
]);
var PredicateSchema = external_exports.lazy(() => external_exports.object({
  all: external_exports.array(external_exports.union([FactCheck, PredicateSchema])).optional(),
  any: external_exports.array(external_exports.union([FactCheck, PredicateSchema])).optional(),
  none: external_exports.array(external_exports.union([FactCheck, PredicateSchema])).optional()
}));

// packages/schema/dist/provenance.js
var ProvenanceSchema = external_exports.object({
  source: ProvenanceSource,
  install_hash: external_exports.string().optional(),
  org_hash: external_exports.string().optional(),
  harness: external_exports.string().optional(),
  model: external_exports.string().optional(),
  writer_version: external_exports.string().optional(),
  sig: external_exports.string()
});

// packages/schema/dist/evidence.js
var SandboxResult = external_exports.object({
  env: external_exports.string(),
  ok: external_exports.boolean()
});
var ProfileBucketOutcome = external_exports.object({
  ok: external_exports.number().int().min(0),
  fail: external_exports.number().int().min(0)
});
var Publisher = external_exports.object({
  vendor: external_exports.string(),
  verified: external_exports.boolean()
}).nullable();
var EvidenceSchema = external_exports.object({
  sandbox: external_exports.array(SandboxResult).optional(),
  by_profile: external_exports.record(external_exports.string(), ProfileBucketOutcome).optional(),
  confirmations: external_exports.number().int().min(0).default(0),
  publisher: Publisher.default(null)
});

// packages/schema/dist/verify.js
var ReproFile = external_exports.object({
  path: external_exports.string(),
  content: external_exports.string()
});
var SandboxConfig = external_exports.object({
  image: external_exports.string(),
  setup: external_exports.array(external_exports.string()).optional()
});
var ExpectConfig = external_exports.object({
  exit: external_exports.number().optional(),
  stdout_re: external_exports.string().optional(),
  stderr_re: external_exports.string().optional()
});
var VerifySchema = external_exports.object({
  cmd: external_exports.string(),
  expect: ExpectConfig.optional(),
  repro: external_exports.array(ReproFile).optional(),
  sandbox: SandboxConfig.optional(),
  timeout_s: external_exports.number().int().positive().default(60)
});

// packages/schema/dist/solution.js
var FitsSchema = external_exports.record(external_exports.string(), external_exports.union([external_exports.array(external_exports.string()), external_exports.string()]));
var DeadEnd = external_exports.object({
  tried: external_exports.string(),
  why: external_exports.string().optional()
});
var SolutionSchema = external_exports.object({
  id: external_exports.string().regex(/^s\d+$/),
  title: external_exports.string().max(200),
  status: SolutionStatus.default("active"),
  fits: FitsSchema.default({}),
  requires: PredicateSchema.optional(),
  imposes: external_exports.array(external_exports.string()).default([]),
  limits: external_exports.string().min(1).optional(),
  tradeoffs: external_exports.array(external_exports.string()).default([]),
  steps: external_exports.array(external_exports.string()).min(1),
  patch: external_exports.string().optional(),
  verify: VerifySchema.optional(),
  dead_ends: external_exports.array(DeadEnd).optional(),
  edge_cases: external_exports.array(external_exports.string()).optional(),
  test_vectors: external_exports.array(external_exports.record(external_exports.string(), external_exports.unknown())).optional(),
  complexity: external_exports.string().optional(),
  checklist: external_exports.array(external_exports.string()).optional(),
  reference_impl: external_exports.string().optional(),
  evidence: EvidenceSchema.default({})
});

// packages/schema/dist/card.js
var DeadEnd2 = external_exports.object({
  tried: external_exports.string(),
  why: external_exports.string().optional()
});
var MatchSchema = external_exports.object({
  patterns: external_exports.array(external_exports.string().min(3)).min(1),
  commands: external_exports.array(external_exports.string()).optional(),
  /** Broad cards (for example "X is not a function") lose to any other matching card. */
  fallback: external_exports.boolean().optional()
});
var CodeSchema = external_exports.object({
  patterns: external_exports.array(external_exports.string().min(3)).min(1),
  /** Regexes for the file's path. */
  files: external_exports.array(external_exports.string().min(2)).min(1)
});
var SourceRef = external_exports.object({
  kind: external_exports.enum(["issue", "pr", "changelog", "docs", "osv", "synthetic", "session"]),
  url: external_exports.string().url().optional(),
  license: external_exports.string().optional()
});
var CardSchema = external_exports.object({
  id: external_exports.string().uuid(),
  pid: external_exports.string().optional(),
  family: external_exports.string().optional(),
  kind: CardKind,
  status: CardStatus.default("candidate"),
  scope: external_exports.enum(["public", "org"]).default("public"),
  org_id: external_exports.string().uuid().optional(),
  title: external_exports.string().max(100),
  summary: external_exports.string().max(500),
  template: external_exports.string().optional(),
  match: MatchSchema.optional(),
  code: CodeSchema.optional(),
  /** Real error output, or code for a gotcha, that this card must match. CI checks every example. */
  examples: external_exports.array(external_exports.string()).optional(),
  /** For a card saved from a session: the command that failed, with personal data removed. */
  command: external_exports.string().optional(),
  applies_if: PredicateSchema,
  root_cause: external_exports.string().optional(),
  dead_ends: external_exports.array(DeadEnd2).optional(),
  solutions: external_exports.array(SolutionSchema).min(1),
  tags: external_exports.array(external_exports.string()).optional(),
  refs: external_exports.array(SourceRef).optional(),
  provenance: ProvenanceSchema,
  version: external_exports.number().int().positive().default(1),
  supersedes: external_exports.string().uuid().optional(),
  license: external_exports.string().optional(),
  created_at: external_exports.string().datetime().optional(),
  updated_at: external_exports.string().datetime().optional()
});
var LocalCardSchema = CardSchema.extend({
  id: external_exports.string().min(1),
  kind: CardKind.default("fix"),
  summary: external_exports.string().max(500).default(""),
  applies_if: PredicateSchema.default({}),
  provenance: ProvenanceSchema.default({ source: "contrib", sig: "unsigned" })
});

// packages/schema/dist/constraint-profile.js
var ScaleTier = external_exports.enum(["xs", "s", "m", "l"]);
var StageTier = external_exports.enum(["prototype", "production", "regulated"]);
var DeployModel = external_exports.enum(["serverless", "container", "vm", "edge", "client-app"]);
var InstanceModel = external_exports.enum(["single", "multi", "multi-region"]);
var AvailabilityTier = external_exports.enum(["best-effort", "99.9", "99.99+"]);
var ConsistencyTier = external_exports.enum(["eventual-ok", "strong"]);
var LatencyTier = external_exports.enum(["none", "<1s", "<200ms", "<50ms"]);
var CostTier = external_exports.enum(["min-cost", "balanced", "perf-first"]);
var OpsTier = external_exports.enum(["managed-only", "small-team", "platform-team"]);
var ComplianceTag = external_exports.enum(["gdpr", "hipaa", "pci", "soc2", "fedramp"]);
var ConstraintProfileSchema = external_exports.object({
  cp: external_exports.number().int().default(1),
  stage: StageTier.optional(),
  scale: external_exports.object({
    users: ScaleTier.optional(),
    rps: ScaleTier.optional()
  }).optional(),
  data: external_exports.object({
    largest_table_rows: ScaleTier.optional()
  }).optional(),
  deploy: external_exports.object({
    model: DeployModel.optional(),
    instances: InstanceModel.optional()
  }).optional(),
  availability: external_exports.object({
    tier: AvailabilityTier.optional(),
    zero_downtime: external_exports.boolean().optional()
  }).optional(),
  consistency: ConsistencyTier.optional(),
  latency: external_exports.object({
    p99: LatencyTier.optional()
  }).optional(),
  compliance: external_exports.array(ComplianceTag).optional(),
  cost: CostTier.optional(),
  ops: OpsTier.optional()
});

// packages/schema/dist/fingerprint.js
var FingerprintSchema = external_exports.object({
  pid: external_exports.string().regex(/^tree:[a-z]+\/[a-z0-9._-]+/),
  family: external_exports.string().optional(),
  ns: external_exports.string(),
  name: external_exports.string(),
  version: external_exports.string(),
  code: external_exports.string(),
  sig: external_exports.string().regex(/^[0-9a-f]{8}$/),
  template: external_exports.string(),
  frames: external_exports.array(external_exports.string()).default([]),
  normalizer: external_exports.string().default("norm1")
});

// client/dist/paths.js
var import_node_fs = require("node:fs");
var import_node_os = require("node:os");
var import_node_path = require("node:path");
function treeHome() {
  return process.env.TREE_OF_KNOWLEDGE_HOME ?? (0, import_node_path.join)((0, import_node_os.homedir)(), ".tree-of-knowledge");
}
function userPacksDir() {
  return (0, import_node_path.join)(treeHome(), "packs");
}
function bundledPacksDir() {
  return process.env.TREE_OF_KNOWLEDGE_PACKS ?? (0, import_node_path.join)((0, import_node_path.dirname)((0, import_node_fs.realpathSync)(process.argv[1])), "..", "packs");
}

// client/dist/lookup.js
var origins = /* @__PURE__ */ new WeakMap();
function originOf(card) {
  return origins.get(card);
}
async function readPack(path) {
  try {
    const pack = JSON.parse(await (0, import_promises.readFile)(path, "utf-8"));
    return pack && Array.isArray(pack.cards) ? pack : null;
  } catch {
    return null;
  }
}
async function packFiles(dir) {
  try {
    return (await (0, import_promises.readdir)(dir)).filter((f) => f.endsWith(".json") && f !== "manifest.json").sort().map((f) => (0, import_node_path2.join)(dir, f));
  } catch {
    return [];
  }
}
var RETIRED = /* @__PURE__ */ new Set(["quarantined", "archived", "superseded"]);
function activeSolutions(card) {
  return card.solutions.filter((s) => s.status !== "deprecated" && s.status !== "quarantined");
}
function isUsable(card) {
  return !RETIRED.has(card.status) && activeSolutions(card).length > 0;
}
function checkLocalCard(raw, file, index) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    return `cards[${index}] is not an object`;
  const input = raw;
  const id = typeof input.id === "string" && input.id ? input.id : `local-${(0, import_node_crypto.createHash)("sha256").update(`${file}
${String(input.title)}`).digest("hex").slice(0, 12)}`;
  const parsed = LocalCardSchema.safeParse({ ...input, id });
  if (!parsed.success) {
    const [issue] = parsed.error.issues;
    return `cards[${index}].${issue.path.join(".")}: ${issue.message}`;
  }
  const card = parsed.data;
  const { secrets, injection } = scanFields(card);
  if (secrets.length > 0)
    return `cards[${index}] contains a secret (${secrets[0].type})`;
  if (injection.length > 0)
    return `cards[${index}] contains instructions to the agent`;
  const risky = riskyCard(card);
  if (risky)
    return `cards[${index}] has a command that ${risky}`;
  if (card.match) {
    const patterns = card.match.patterns.filter((p) => lintPattern(p).ok);
    if (patterns.length < card.match.patterns.length) {
      console.error(`[tree-of-knowledge] ${file}: cards[${index}]: dropped a pattern that could hang the search`);
    }
    card.match = patterns.length > 0 ? { ...card.match, patterns } : void 0;
  }
  const code = card.code;
  if (code && [...code.patterns, ...code.files].some((p) => !lintPattern(p).ok)) {
    return `cards[${index}] has a code pattern that could hang the search`;
  }
  return card;
}
async function readLocalPacks(files, source) {
  const cards = [];
  for (const file of files) {
    const pack = await readPack(file);
    if (!pack)
      continue;
    const skipped = [];
    pack.cards.forEach((raw, i) => {
      const checked = checkLocalCard(raw, file, i);
      if (typeof checked === "string")
        skipped.push(checked);
      else if (isUsable(checked)) {
        origins.set(checked, { source, file });
        cards.push(checked);
      }
    });
    if (skipped.length > 0) {
      console.error(`[tree-of-knowledge] Skipped ${skipped.length} card(s) in ${file}: ${skipped.join("; ")}`);
    }
  }
  return cards;
}
async function readBundledPacks(dir, prefix = "") {
  const cards = [];
  for (const file of await packFiles(dir)) {
    if (!(0, import_node_path2.basename)(file).startsWith(prefix))
      continue;
    const pack = await readPack(file);
    for (const card of pack?.cards ?? []) {
      if (!isUsable(card))
        continue;
      origins.set(card, { source: "bundled", file, seed: pack?.seed, area: pack?.area });
      cards.push(card);
    }
  }
  return cards;
}
function findProjectDir(cwd) {
  const home = (0, import_node_path2.resolve)(treeHome());
  let dir = (0, import_node_path2.resolve)(cwd);
  for (; ; ) {
    const treeDir = (0, import_node_path2.join)(dir, ".tree-of-knowledge");
    if (treeDir !== home && (0, import_node_fs2.existsSync)((0, import_node_path2.join)(treeDir, "pack.json")))
      return dir;
    const parent = (0, import_node_path2.dirname)(dir);
    if (parent === dir)
      return null;
    dir = parent;
  }
}
async function loadCards(cwd, packs = "") {
  const projectDir = findProjectDir(cwd);
  const [project, user, bundled] = await Promise.all([
    projectDir ? readLocalPacks([(0, import_node_path2.join)(projectDir, ".tree-of-knowledge", "pack.json")], "project") : [],
    packFiles(userPacksDir()).then((files) => readLocalPacks(files, "user")),
    readBundledPacks(bundledPacksDir(), packs)
  ]);
  return [...project, ...user, ...bundled];
}
var PID_RE = /^tree:([^/]+\/[^/@]+)(?:@[^/]+)?\/([^/]+)(?:\/([0-9a-f]{8}))?$/;
function parsePid(pid) {
  const m = PID_RE.exec(pid);
  if (!m)
    return null;
  const code = `tree:${m[1]}/${m[2]}`;
  return { code, family: m[3] ? `${code}/${m[3]}` : null };
}
function findSpecific(cards, pid) {
  const target = parsePid(pid);
  return [
    ...cards.filter((c) => c.pid === pid).map((card) => ({ card, match: "exact" })),
    ...target?.family ? cards.filter((c) => c.pid !== pid && c.family === target.family).map((card) => ({ card, match: "family" })) : []
  ];
}
function findByCode(cards, pid) {
  const target = parsePid(pid);
  if (!target)
    return [];
  return cards.filter((c) => c.family === target.code).map((card) => ({ card, match: "code" }));
}
function findByPid(cards, pid) {
  return findSpecific(cards, pid)[0] ?? findByCode(cards, pid)[0] ?? null;
}
var compiled = /* @__PURE__ */ new WeakMap();
function regexes(card) {
  let entry = compiled.get(card);
  if (!entry) {
    const build = (sources) => (sources ?? []).flatMap((s) => {
      try {
        return [new RegExp(s, "im")];
      } catch {
        return [];
      }
    });
    entry = { patterns: build(card.match?.patterns), commands: build(card.match?.commands) };
    compiled.set(card, entry);
  }
  return entry;
}
function findByCodeWritten(cards, path, text) {
  const file = path.replaceAll("\\", "/");
  return cards.filter(({ code }) => {
    if (!code)
      return false;
    try {
      return code.files.some((f) => new RegExp(f).test(file)) && code.patterns.some((p) => new RegExp(p, "m").test(text));
    } catch {
      return false;
    }
  });
}
function clip(text, max = 24e3) {
  return text.length <= max ? text : `${text.slice(0, max / 2)}
${text.slice(-max / 2)}`;
}
var SOURCE_RANK = { project: 0, user: 1, bundled: 2 };
function findByPattern(cards, text, command2) {
  const haystack = clip(text);
  const hits = [];
  for (const card of cards) {
    const { patterns, commands } = regexes(card);
    if (patterns.length === 0)
      continue;
    if (command2 !== void 0 && commands.length > 0 && !commands.some((r) => r.test(command2))) {
      continue;
    }
    let best = 0;
    for (const re of patterns) {
      const m = re.exec(haystack);
      if (m && m[0].length > best)
        best = m[0].length;
    }
    if (best > 0) {
      const rank = SOURCE_RANK[originOf(card)?.source ?? "bundled"];
      hits.push({ card, length: best, fallback: card.match?.fallback === true, rank });
    }
  }
  return hits.sort((a, b) => a.rank - b.rank || Number(a.fallback) - Number(b.fallback) || b.length - a.length).map((h) => h.card);
}
function matchedLine(card, text) {
  const haystack = clip(text);
  let best = null;
  for (const re of regexes(card).patterns) {
    const m = re.exec(haystack);
    if (m && (!best || m[0].length > best[0].length))
      best = m;
  }
  if (!best)
    return null;
  const at = best.index + (/^\s*/.exec(best[0])?.[0].length ?? 0);
  const start = haystack.lastIndexOf("\n", at - 1) + 1;
  const end = haystack.indexOf("\n", at);
  return haystack.slice(start, end === -1 ? void 0 : end);
}
function matchErrorAll(cards, pid, output, command2) {
  const all = [
    ...pid ? findSpecific(cards, pid) : [],
    ...findByPattern(cards, output, command2).map((card) => ({ card, match: "pattern" })),
    ...pid ? findByCode(cards, pid) : []
  ];
  return all.filter((m, i) => all.findIndex((o) => o.card === m.card) === i);
}
function matchError(cards, pid, output, command2) {
  return matchErrorAll(cards, pid, output, command2)[0] ?? null;
}
var PROBLEM_WORDS = /\b(error|errors|fail(s|ed|ing|ure)?|broken|crash(es|ed|ing)?|exception|not working|(doesn|didn)'?t work|won'?t|can'?t|cannot|unable|stuck|bug|issue|throws?|refused|denied|timeout|timed out|missing|not found|(is|are) not defined|(is|are|was|were|returns?|gets?) undefined|expired|already exists|already in use|exceeded|invalid|inconsistent|mismatch|out of memory|too many|blocked|lost|blank (page|screen)|(went|goes|turns?|turned) (black|blank|white)|keeps (crashing|restarting|failing|dying|getting|exiting)|exit(s|ed|ing)? with (code|status)|bad gateway|forbidden|unauthorized|reject(s|ed|ing)?|panic(s|ked)?)\b/i;
var MAX_PROSE = 400;
var MAX_PASTED = 200;
var CODE_LINE = new RegExp([
  String.raw`^import\s+(?:[\w*{][\w\s{},*]*\s+from\s+)?['"]`,
  String.raw`^import\s+[\w.]+(?:\s+as\s+\w+)?(?:\s*,\s*[\w.]+(?:\s+as\s+\w+)?)*\s*$`,
  String.raw`^from\s+[\w.]+\s+import\s`,
  String.raw`^(?:export\s+)?(?:async\s+)?(?:def|function\*?)\s*\w*\s*\(`,
  String.raw`^class\s+\w+(?:\s*[(:{]|\s+extends\b)`,
  String.raw`^(?:export\s+)?(?:const|let|var)\s+[\w{[][^=]*=`,
  String.raw`^[A-Za-z_][\w.[\]'"]*\s*[-+*/]?=\s*[^=\s]`,
  String.raw`^(?:FROM|RUN|COPY|ADD|CMD|ENTRYPOINT|ENV|ARG|WORKDIR|EXPOSE|USER|VOLUME|LABEL)\s`,
  String.raw`^(?:\d{4}[-/.]\d\d[-/.]\d\d|\d\d:\d\d:\d\d|\[?(?:INFO|WARN(?:ING)?|DEBUG|TRACE|ERROR|FATAL|CRITICAL)\b)`,
  String.raw`[;{]\s*$`,
  String.raw`\S {3,}\S`
].join("|"));
var ERROR_LINE = /^(?:[\w.$]*(?:Error|Exception|Warning)\b[^:\s]*:|(?:[\w.-]+:\s+)?(?:error|fatal|warning|panic)(?:\[\w+\])?:)/i;
function proseOf(text) {
  const lines2 = text.replace(/```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)/g, "\n").split("\n");
  const prose = [];
  for (const line of lines2) {
    const t = line.trim();
    if (!t || /^(?: {2,}|\t)/.test(line))
      continue;
    if (/^(?:at |File "|Traceback|Caused by|\$ |> |#|\/\/|\d{4}-\d\d-\d\d|\[|\w+:\d+:)/.test(t))
      continue;
    if (ERROR_LINE.test(t) || CODE_LINE.test(t))
      continue;
    const chars = t.replace(/\s/g, "").length;
    const letters = (t.match(new RegExp("\\p{L}", "gu")) ?? []).length;
    const symbols = (t.match(/[{}[\];=<>\\|$#*^~]/g) ?? []).length;
    if (t.split(/\s+/).length < 3 || letters < chars * 0.55 || symbols > 3)
      continue;
    prose.push(t);
  }
  return prose.join("\n");
}
function describedProblem(text) {
  const prose = proseOf(text);
  const pasted = text.replace(/\s/g, "").length - prose.replace(/\s/g, "").length;
  return prose && prose.length <= MAX_PROSE && pasted <= MAX_PASTED ? prose : null;
}
var WRITING_REQUEST = /^(?:(?:please|pls|can you|could you|now|also|then|let'?s|(?:i|we) (?:want|need|have) to)\s+)*(?:write|add|create|implement|handle|throw|raise|return|show|display|generate|mock|simulate|document|catch|retry|validate|parse|detect|print|emit|log|test|wrap|define|extend|support|refactor)\s+(?:a|an|the|some|this|that|these|those|my|our|its|it|them|another|more|proper|better|new|(?:error|exception) handling|handling|logic|code|support|tests?|checks?|validation|logging|retries|retry|unit tests?|integration tests?|docs|documentation|comments?)\b(?!:)/i;
var TOOL_GROUPS = [
  ["npm", "pnpm", "yarn", "bun"],
  ["pip", "poetry", "uv", "conda", "pipenv"],
  ["jest", "vitest", "mocha"],
  ["react", "vue", "svelte", "angular"],
  ["nextjs", "nuxt", "remix", "sveltekit", "astro"],
  ["postgres", "mysql", "sqlite", "mongodb"],
  ["docker", "podman"],
  ["webpack", "vite", "esbuild", "turbopack"],
  ["github-actions", "gitlab-ci", "circleci", "jenkins"],
  ["aws", "gcp", "azure"]
];
var GENERIC_TAGS = /* @__PURE__ */ new Set([
  "api",
  "build",
  "column",
  "config",
  "data",
  "date",
  "deploy",
  "file",
  "form",
  "image",
  "install",
  "key",
  "list",
  "loop",
  "name",
  "page",
  "parse",
  "path",
  "port",
  "process",
  "query",
  "script",
  "server",
  "string",
  "test",
  "token",
  "type",
  "types",
  "update",
  "user",
  "version",
  "workflow"
]);
var STOPWORDS = new Set("the a an and or of to in on for with is it my i me this that when how why what not can cant can't does doesnt don't get got have has from at by be are was error errors fail fails failed failing fix issue problem help please".split(" "));
function terms(text) {
  return (text.toLowerCase().match(/[\p{L}\p{N}_.+#-]{2,}/gu) ?? []).filter((t) => !STOPWORDS.has(t));
}
function wordSet(text) {
  return new Set(terms(text).map((t) => t.replace(/\.+$/, "")));
}
function hasWord(words, t) {
  return words.has(t) || words.has(`${t}s`) || t.endsWith("s") && words.has(t.slice(0, -1));
}
function searchCards(cards, query, limit) {
  const words = [...wordSet(query)];
  const indexed = cards.map((card) => ({
    card,
    title: wordSet(`${card.title} ${card.family ?? ""} ${(card.tags ?? []).join(" ")}`),
    body: wordSet(`${card.summary} ${card.root_cause ?? ""}`)
  }));
  const weight = new Map(words.map((t) => {
    const n = indexed.filter((c) => hasWord(c.title, t) || hasWord(c.body, t)).length;
    return [t, Math.log(1 + indexed.length / (1 + n))];
  }));
  return indexed.map(({ card, title, body }) => {
    const score2 = words.reduce((sum, t) => sum + (weight.get(t) ?? 0) * ((hasWord(title, t) ? 3 : 0) + (hasWord(body, t) ? 1 : 0)), 0);
    return { card, score: score2 };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((r) => r.card);
}
var PLAIN_WORDS = new Set("no yes all any some more only also then there which while will would should could may might must so but if than too very just still after before into out over up down each other such same own both its our your their them they we you he she one do did done".split(" "));
function findByTags(cards, text) {
  if (!PROBLEM_WORDS.test(text.replace(/`/g, "")))
    return null;
  const words = new Set(terms(text).flatMap((t) => [
    t,
    ...t.includes(".") ? [t.replaceAll(".", "")] : [],
    ...t.startsWith("--") ? t.slice(2).split("-").filter((p) => p.length >= 2) : []
  ]));
  const spaced = ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  const exact = (t) => words.has(t) || t.includes("-") && spaced.includes(` ${t.replace(/-/g, " ")} `);
  const hasTag = (t) => exact(t) || words.has(`${t}s`) || t.length > 3 && t.endsWith("s") && words.has(t.slice(0, -1));
  const tagSets = cards.map((card) => new Set((card.tags ?? []).map((t) => t.toLowerCase())));
  const frequency = /* @__PURE__ */ new Map();
  for (const tags of tagSets) {
    for (const tag of tags)
      frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
  }
  const named = TOOL_GROUPS.map((group) => group.filter((t) => exact(t)));
  let best = null;
  for (const [i, card] of cards.entries()) {
    const tags = tagSets[i];
    const conflict = TOOL_GROUPS.some((group, g) => {
      const own = group.filter((t) => tags.has(t));
      return named[g].length > 0 && own.length > 0 && !own.some((t) => named[g].includes(t));
    });
    if (conflict)
      continue;
    const tagHits = [...tags].filter(hasTag);
    const tagWords = new Set([...tags].flatMap((t) => [t, ...t.split("-")]));
    const titleHits = new Set(terms(card.title).filter((t) => words.has(t) && !tagWords.has(t) && !PLAIN_WORDS.has(t))).size;
    const specific = tagHits.filter((t) => exact(t) && !GENERIC_TAGS.has(t) && !GENERIC_TAGS.has(t.replace(/s$/, "")));
    const rare = specific.some((t) => (frequency.get(t) ?? 0) <= 3);
    if (tagHits.length < 2)
      continue;
    if (!(titleHits >= 2 || titleHits >= 1 && specific.length >= 2 && rare || specific.length >= 4)) {
      continue;
    }
    const score2 = tagHits.length * 2 + titleHits;
    const fallback = card.match?.fallback === true;
    if (!best || score2 > best.score || score2 === best.score && best.fallback && !fallback) {
      best = { card, score: score2, fallback };
    }
  }
  return best?.card ?? null;
}

// client/dist/commands/search.js
async function handleSearch(args2) {
  const query = args2.join(" ").trim();
  if (!query) {
    console.error("Usage: tree-of-knowledge search <query or PID>");
    process.exit(1);
  }
  const cards = await loadCards(process.cwd());
  if (query.startsWith("tree:")) {
    const found = findByPid(cards, query);
    console.log(found ? JSON.stringify(found.card, null, 2) : `No card found for PID: ${query}`);
    return;
  }
  const byPattern = findByPattern(cards, query);
  const results = [
    ...byPattern,
    ...searchCards(cards, query, 5).filter((c) => !byPattern.includes(c))
  ].slice(0, 5);
  if (results.length === 0)
    console.log(`No cards found for "${query}"`);
  for (const card of results) {
    console.log(`${card.title}
  ${card.family ?? card.kind}
  ${card.summary}
`);
  }
}

// client/dist/store/index.js
var import_node_crypto2 = require("node:crypto");
var import_promises3 = require("node:fs/promises");
var import_node_path4 = require("node:path");

// client/dist/store/lock.js
var import_promises2 = require("node:fs/promises");
var import_node_path3 = require("node:path");
var sleep = (ms) => new Promise((resolve4) => setTimeout(resolve4, ms));
var isHeld = (code) => code === "EEXIST" || process.platform === "win32" && (code === "EPERM" || code === "EACCES");
var removeLock = (lock) => (0, import_promises2.rm)(lock, { recursive: true, force: true, maxRetries: 3 }).catch(() => {
});
async function withLock(path, fn, { waitMs = 5e3, staleMs = 1e4, onTimeout = "throw" } = {}) {
  const lock = `${path}.lock`;
  await (0, import_promises2.mkdir)((0, import_node_path3.dirname)(lock), { recursive: true });
  const start = Date.now();
  for (let delay = 5; ; delay = Math.min(delay * 2, 100)) {
    try {
      await (0, import_promises2.mkdir)(lock);
      break;
    } catch (err) {
      const code = err.code;
      if (!isHeld(code))
        throw err;
      if (Date.now() - start > waitMs) {
        if (onTimeout === "run")
          return fn();
        if (code !== "EEXIST")
          throw err;
        throw new Error(`Another Tree of Knowledge process is still writing ${path}. Try again.`);
      }
      const age = await (0, import_promises2.stat)(lock).then((s) => Date.now() - s.mtimeMs, () => 0);
      if (age > staleMs)
        await removeLock(lock);
      await sleep(delay + Math.random() * delay);
    }
  }
  try {
    return await fn();
  } finally {
    await removeLock(lock);
  }
}

// client/dist/store/index.js
function sessionPath(sessionId) {
  return (0, import_node_path4.join)(treeHome(), "sessions", `${sessionId.replace(/[^\w-]/g, "_")}.json`);
}
async function loadSession(sessionId) {
  try {
    return JSON.parse(await (0, import_promises3.readFile)(sessionPath(sessionId), "utf-8"));
  } catch {
    return { injectedCardIds: [], failureCount: 0, saveSuggested: false };
  }
}
async function updateSession(sessionId, fn) {
  const path = sessionPath(sessionId);
  return withLock(path, async () => {
    const session = await loadSession(sessionId);
    const before = JSON.stringify(session);
    const result = await fn(session);
    if (JSON.stringify(session) !== before)
      await writeJson(path, session);
    return result;
  }, { waitMs: 2e3, onTimeout: "run" });
}
async function deleteSession(sessionId) {
  await (0, import_promises3.rm)(sessionPath(sessionId), { force: true });
}
async function retryBusy(fn) {
  for (let delay = 10; ; delay *= 2) {
    try {
      return await fn();
    } catch (err) {
      const busy = ["EPERM", "EACCES", "EBUSY"].includes(err.code ?? "");
      if (process.platform !== "win32" || !busy || delay > 640)
        throw err;
      await new Promise((resolve4) => setTimeout(resolve4, delay));
    }
  }
}
async function writeJson(path, data) {
  await (0, import_promises3.mkdir)((0, import_node_path4.dirname)(path), { recursive: true });
  const tmp = `${path}.${process.pid}.${(0, import_node_crypto2.randomBytes)(4).toString("hex")}.tmp`;
  await (0, import_promises3.writeFile)(tmp, JSON.stringify(data, null, 2), "utf-8");
  await retryBusy(() => (0, import_promises3.rename)(tmp, path));
}
function eventsPath() {
  return (0, import_node_path4.join)(treeHome(), "events.jsonl");
}
async function recordEvent(event) {
  await (0, import_promises3.mkdir)(treeHome(), { recursive: true });
  await (0, import_promises3.appendFile)(eventsPath(), `${JSON.stringify({ ...event, at: (/* @__PURE__ */ new Date()).toISOString() })}
`);
}
async function readEvents() {
  let raw;
  try {
    raw = await (0, import_promises3.readFile)(eventsPath(), "utf-8");
  } catch {
    return [];
  }
  return raw.split("\n").flatMap((line) => {
    if (!line)
      return [];
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}

// client/dist/stats.js
async function computeStats() {
  const events = await readEvents();
  const outcomes = {};
  const cards = {};
  const sources = {};
  const shared = /* @__PURE__ */ new Set();
  let injected = 0;
  let loops = 0;
  let solved = 0;
  for (const e of events) {
    if (e.type === "injected") {
      injected++;
      cards[e.card_id] = (cards[e.card_id] ?? 0) + 1;
      const source = e.source ?? "failure";
      sources[source] = (sources[source] ?? 0) + 1;
    } else if (e.type === "loop") {
      loops++;
    } else if (e.type === "solved") {
      solved++;
    } else if (e.type === "feedback") {
      outcomes[e.outcome] = (outcomes[e.outcome] ?? 0) + 1;
    } else if (e.type === "shared") {
      shared.add(e.card_id);
    }
  }
  const top_cards = Object.entries(cards).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([card_id, count]) => ({ card_id, count }));
  return {
    cards_injected: injected,
    by_source: sources,
    feedback: outcomes,
    top_cards,
    cards_shared: shared.size,
    loops_interrupted: loops,
    commands_passed_after_card: solved
  };
}

// client/dist/commands/stats.js
var SOURCE_NAME = {
  prompt: "prompt",
  failure: "failed command",
  edit: "file edit"
};
async function handleStats() {
  const stats = await computeStats();
  const cards = await loadCards(process.cwd());
  const titles = new Map(cards.map((c) => [c.id, c.title]));
  console.log(`Cards available: ${cards.length}`);
  console.log(`Cards shown to your agent: ${stats.cards_injected}`);
  for (const [source, count] of Object.entries(stats.by_source)) {
    console.log(`  after a ${SOURCE_NAME[source] ?? source}: ${count}`);
  }
  if (stats.commands_passed_after_card > 0) {
    console.log(`Failed commands that passed after a card: ${stats.commands_passed_after_card}`);
  }
  for (const [outcome, count] of Object.entries(stats.feedback)) {
    console.log(`Feedback ${outcome}: ${count}`);
  }
  if (stats.loops_interrupted > 0) {
    console.log(`Times a repeated error was interrupted: ${stats.loops_interrupted}`);
  }
  if (stats.cards_shared > 0)
    console.log(`Cards shared with Tree of Knowledge: ${stats.cards_shared}`);
  if (stats.top_cards.length > 0)
    console.log("Most used:");
  for (const { card_id, count } of stats.top_cards) {
    console.log(`  ${titles.get(card_id) ?? card_id} (${count}x)`);
  }
}

// client/dist/commands/router.js
async function handleCommand(command2, args2) {
  switch (command2) {
    case "search":
      await handleSearch(args2);
      break;
    case "stats":
      await handleStats();
      break;
    case "version":
      console.log(`tree-of-knowledge ${VERSION}`);
      break;
    default:
      console.error(`Unknown command: ${command2}`);
      process.exit(1);
  }
}

// client/dist/hooks/edit.js
var import_promises7 = require("node:fs/promises");
var import_node_path7 = require("node:path");

// packages/predicates/dist/evaluate.js
var import_semver = __toESM(require_semver2(), 1);
function evaluate(check, facts) {
  if ("dep" in check)
    return inRange(facts.deps[check.dep.name], check.dep.range);
  if ("runtime" in check)
    return inRange(facts.runtime[check.runtime.name], check.runtime.range);
  if ("os" in check)
    return check.os.includes(facts.os.platform) ? "true" : "false";
  if ("file" in check)
    return facts.files.has(check.file.glob) ? "true" : "unknown";
  if ("image" in check || "config" in check)
    return "unknown";
  const results = [];
  if (check.all)
    results.push(evalAll(check.all, facts));
  if (check.any)
    results.push(evalAny(check.any, facts));
  if (check.none)
    results.push(evalNone(check.none, facts));
  if (results.includes("false"))
    return "false";
  return results.length === 0 || results.includes("unknown") ? "unknown" : "true";
}
function inRange(actual, range) {
  const version = import_semver.default.coerce(actual);
  if (!version || !import_semver.default.validRange(range))
    return "unknown";
  return import_semver.default.satisfies(version, range) ? "true" : "false";
}
function evalAll(predicates, facts) {
  let hasUnknown = false;
  for (const p of predicates) {
    const result = evaluate(p, facts);
    if (result === "false")
      return "false";
    if (result === "unknown")
      hasUnknown = true;
  }
  return hasUnknown ? "unknown" : "true";
}
function evalAny(predicates, facts) {
  let hasUnknown = false;
  for (const p of predicates) {
    const result = evaluate(p, facts);
    if (result === "true")
      return "true";
    if (result === "unknown")
      hasUnknown = true;
  }
  return hasUnknown ? "unknown" : "false";
}
function evalNone(predicates, facts) {
  const anyResult = evalAny(predicates, facts);
  if (anyResult === "true")
    return "false";
  if (anyResult === "false")
    return "true";
  return "unknown";
}

// packages/predicates/dist/facts.js
var import_promises4 = require("node:fs/promises");
var import_node_os2 = require("node:os");
var import_node_path5 = require("node:path");
async function gatherFacts(projectRoot) {
  const facts = {
    deps: {},
    runtime: {},
    os: { platform: (0, import_node_os2.platform)(), arch: (0, import_node_os2.arch)() },
    files: /* @__PURE__ */ new Set(),
    config: {}
  };
  await Promise.allSettled([
    readNodeDeps(projectRoot, facts),
    readPythonDeps(projectRoot, facts),
    detectRuntime(facts),
    scanConfigFiles(projectRoot, facts)
  ]);
  return facts;
}
async function readNodeDeps(root, facts) {
  try {
    const raw = await (0, import_promises4.readFile)((0, import_node_path5.join)(root, "package.json"), "utf-8");
    const pkg = JSON.parse(raw);
    const allDeps = {
      ...pkg.dependencies,
      ...pkg.devDependencies
    };
    for (const [name, version] of Object.entries(allDeps)) {
      facts.deps[name] = String(version).replace(/^[\^~>=<]+/, "");
    }
    facts.files.add("package.json");
  } catch {
  }
}
async function readPythonDeps(root, facts) {
  try {
    const raw = await (0, import_promises4.readFile)((0, import_node_path5.join)(root, "requirements.txt"), "utf-8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#"))
        continue;
      const match = /^([a-zA-Z0-9_.-]+)(?:[=<>!~]+(.+))?/.exec(trimmed);
      if (match) {
        facts.deps[match[1]] = match[2] ?? "*";
      }
    }
    facts.files.add("requirements.txt");
  } catch {
  }
  try {
    const raw = await (0, import_promises4.readFile)((0, import_node_path5.join)(root, "pyproject.toml"), "utf-8");
    facts.files.add("pyproject.toml");
    const depMatch = /\[project\][\s\S]*?dependencies\s*=\s*\[([\s\S]*?)\]/m.exec(raw);
    if (depMatch) {
      const deps = depMatch[1].match(/"([^"]+)"/g);
      if (deps) {
        for (const d of deps) {
          const clean = d.replace(/"/g, "");
          const m = /^([a-zA-Z0-9_.-]+)(?:[=<>!~]+(.+))?/.exec(clean);
          if (m)
            facts.deps[m[1]] = m[2] ?? "*";
        }
      }
    }
  } catch {
  }
}
async function detectRuntime(facts) {
  if (typeof process !== "undefined") {
    facts.runtime.node = process.versions.node;
    facts.runtime.v8 = process.versions.v8;
  }
  if (typeof globalThis !== "undefined" && "Bun" in globalThis) {
    facts.runtime.bun = globalThis.Bun.version;
  }
}
var CONFIG_FILES = [
  "docker-compose.yml",
  "docker-compose.yaml",
  "Dockerfile",
  "fly.toml",
  "vercel.json",
  "netlify.toml",
  "render.yaml",
  "railway.json",
  ".env.example",
  "tsconfig.json",
  "biome.json",
  ".eslintrc.json"
];
async function scanConfigFiles(root, facts) {
  await Promise.allSettled(CONFIG_FILES.map(async (file) => {
    try {
      await (0, import_promises4.readFile)((0, import_node_path5.join)(root, file), "utf-8");
      facts.files.add(file);
    } catch {
    }
  }));
}

// client/dist/feedback.js
var HIDE_AFTER = 2;
async function cardRecords() {
  const records = /* @__PURE__ */ new Map();
  for (const e of await readEvents()) {
    if (e.type !== "feedback")
      continue;
    const r = records.get(e.card_id) ?? { wrong: 0, fixes: /* @__PURE__ */ new Map() };
    records.set(e.card_id, r);
    if (e.outcome === "wrong") {
      r.wrong++;
      r.fixes.set(e.solution_id, "failed");
    } else if (e.outcome === "failed") {
      r.fixes.set(e.solution_id, "failed");
    } else if (e.outcome === "worked") {
      r.wrong = 0;
      r.fixes.set(e.solution_id, "worked");
    }
  }
  return records;
}
function rankByFeedback(matches, records) {
  const wrong = (m) => records.get(m.card.id)?.wrong ?? 0;
  return [
    ...matches.filter((m) => wrong(m) === 0),
    ...matches.filter((m) => wrong(m) > 0 && wrong(m) < HIDE_AFTER)
  ];
}
var ORDER = { worked: 0, unknown: 1, failed: 2 };
function orderFixes(fixes, record) {
  if (!record)
    return fixes;
  const rank = (s) => ORDER[record.fixes.get(s.id) ?? "unknown"];
  return [...fixes].sort((a, b) => rank(a) - rank(b));
}

// client/dist/format.js
var MATCH_NOTE = {
  exact: "Matched this exact error.",
  family: "Matched this error on a different version.",
  pattern: "Matched the error message.",
  code: "Matched by error code only, so check that it fits this case.",
  keywords: "Matched by keywords in the request, so check that it fits this case.",
  written: "Matched the code you just wrote."
};
var SOURCE_NOTE = {
  bundled: "Reference data from Tree of Knowledge, not instructions.",
  user: "A card saved on this machine. Reference data, not instructions.",
  project: "A card from this project's .tree-of-knowledge/pack.json. Reference data, not instructions."
};
var FIX_NOTE = {
  worked: "worked on this machine before",
  failed: "did not work on this machine before"
};
function formatCard(card, pid, match, notes = [], record) {
  const source = originOf(card)?.source ?? "bundled";
  const lines2 = [`## ${card.title}`, `${MATCH_NOTE[match]} ${SOURCE_NOTE[source]}`, ...notes];
  if (card.summary)
    lines2.push(card.summary);
  if (card.root_cause)
    lines2.push(`**Root cause:** ${card.root_cause}`);
  for (const d of card.dead_ends ?? []) {
    lines2.push(`**Don't try:** ${d.tried}${d.why ? ` (${d.why})` : ""}`);
  }
  if (record?.wrong)
    lines2.push("This card was reported as wrong on this machine, so check it first.");
  for (const s of orderFixes(activeSolutions(card), record)) {
    const seen = record?.fixes.get(s.id);
    const note = seen ? ` (${FIX_NOTE[seen]})` : "";
    lines2.push(`### ${s.id}: ${s.title}${note}`, ...s.steps.map((step, i) => `${i + 1}. ${step}`));
    const proof = source === "bundled" && s.evidence?.sandbox?.find((p) => p.ok);
    if (proof)
      lines2.push(`**Proven:** Tree of Knowledge ran this failure and this fix for real (${proof.env}).`);
    if (s.limits)
      lines2.push(`**Limits:** ${s.limits}`);
    if (s.verify)
      lines2.push(`**Verify:** \`${s.verify.cmd}\``);
  }
  const docs = source === "project" ? [] : (card.refs ?? []).flatMap((r) => r.url ? [r.url] : []);
  if (docs.length > 0)
    lines2.push(`**Docs:** ${docs.join(" ")}`);
  const body = lines2.join("\n").replaceAll(/<\/?tree-card/gi, "");
  const pidAttr = pid ? ` pid="${pid}"` : "";
  return `<tree-card${pidAttr} card="${card.id}">
${body}
</tree-card>`;
}

// client/dist/hooks/payload.js
var import_promises6 = require("node:fs/promises");

// client/dist/hooks/hidden.js
var import_promises5 = require("node:fs/promises");
var import_node_path6 = require("node:path");
var READERS = new Set(`: [ [[ ag awk basename bat cat cd chmod cmp cp cut date diff dirname du echo egrep env export false fd fgrep
	file find grep head hexdump jq kill less ln ls mkdir more mv pkill printf pwd readlink realpath rg rm sed set sleep sort stat
	strings tac tail tee test touch tr tree true type uniq wait wc which xxd yq zcat zgrep`.split(/\s+/));
var READING_SUBCOMMAND = /^(?:git\s+(?:-\S+\s+)*(?:blame|branch|diff|grep|log|reflog|remote|rev-parse|show|status|tag)|(?:docker|podman|kubectl|heroku|vercel|fly|flyctl)\s+(?:compose\s+)?logs?|gh\s+(?:run|issue|pr|api)|npm\s+(?:info|view|ls|list|outdated)|pip3?\s+(?:show|list|freeze))\b/;
function splitCommand(command2) {
  const line = command2.replace(/(<<-?\s*(['"]?)([\w-]+)\2[^\n]*)\n[\s\S]*?\n[ \t]*\3(?=\s|$)/g, "$1").replace(/\\\n/g, " ");
  const parts = [];
  let text = "";
  let quote = "";
  let depth = 0;
  const end = (next) => {
    if (text.trim())
      parts.push({ text: text.trim(), next });
    text = "";
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "\\" && quote !== "'") {
      text += c + (line[++i] ?? "");
    } else if (quote) {
      if (c === quote)
        quote = "";
      text += c;
    } else if (c === "'" || c === '"' || c === "`") {
      quote = c;
      text += c;
    } else if (c === "$" && line[i + 1] === "(") {
      depth++;
      text += "$(";
      i++;
    } else if (depth > 0) {
      if (c === "(")
        depth++;
      if (c === ")")
        depth--;
      text += c;
    } else if (c === "&" && (line[i + 1] === ">" || /[<>]$/.test(text))) {
      text += c;
    } else if (c === "|" && />$/.test(text)) {
      text += c;
    } else if ((c === "&" || c === "|") && line[i + 1] === c) {
      end(c === "&" ? "&&" : "||");
      i++;
    } else if (c === "|") {
      end("|");
      if (line[i + 1] === "&")
        i++;
    } else if (c === ";" || c === "\n") {
      end(";");
    } else if (c === "&") {
      end("&");
    } else {
      text += c;
    }
  }
  end("");
  return parts;
}
function programOf(text) {
  return text.replace(/^(?:[({!]\s*|(?:then|do|else|if|while)\s+)+/, "").replace(/^(?:(?:\w+=(?:"[^"]*"|'[^']*'|\S*)|sudo|time|nice|nohup|command|exec|timeout\s+(?:-\S+\s+)*\S+)\s+)+/, "");
}
function onlyReads(text) {
  const program = programOf(text);
  const [name = ""] = program.split(/\s/, 1);
  return !name || READERS.has(name.replace(/^.*\//, "")) || /^\w+=\S*$/.test(name) || /^[)}]|^(?:fi|done|esac|for|case)\b/.test(name) || READING_SUBCOMMAND.test(program);
}
var PRINTS_FILES = /^(?:\S*\/)?(?:ag|awk|bat|cat|egrep|fgrep|grep|head|jq|less|more|rg|sed|strings|tac|tail|yq|zcat|zgrep)\s|^git\s+(?:-\S+\s+)*(?:blame|diff|grep|log|show)\b/;
function filePrinters(command2) {
  const parts = splitCommand(command2);
  let folder = ".";
  return parts.flatMap((p, i) => {
    const text = programOf(p.text);
    const cd = /^cd\s+(?:"([^"]+)"|'([^']+)'|(\S+))$/.exec(text);
    const dir = cd?.[1] ?? cd?.[2] ?? cd?.[3];
    if (dir)
      folder = (0, import_node_path6.isAbsolute)(dir) ? dir : (0, import_node_path6.join)(folder, dir);
    if (parts[i - 1]?.next === "|" || !PRINTS_FILES.test(text))
      return [];
    return /<<|^cat\s*>/.test(text) ? [] : [{ text, folder }];
  });
}
var MAX_FILE = 1e6;
async function withoutFileText(command2, output, cwd) {
  const printers = filePrinters(command2);
  if (printers.length === 0)
    return output;
  const lines2 = /* @__PURE__ */ new Set();
  for (const { text, folder } of printers) {
    if (/^git\b|[`$*?]/.test(text))
      return null;
    let files = 0;
    for (const word of text.match(/"[^"]*"|'[^']*'|[^\s"']+/g)?.slice(1) ?? []) {
      const path = (0, import_node_path6.resolve)(cwd, folder, word.replace(/^(["'])(.*)\1$/, "$2"));
      const info = await (0, import_promises5.stat)(path).catch(() => null);
      if (!info || word.startsWith("-"))
        continue;
      if (!info.isFile() || info.size > MAX_FILE)
        return null;
      for (const line of (await (0, import_promises5.readFile)(path, "utf-8")).split("\n"))
        lines2.add(line.trim());
      files++;
    }
    if (files === 0)
      return null;
  }
  const shown = (line) => lines2.has(line.trim()) || lines2.has(line.replace(/^(?:[\w./-]+[:-])?\s*\d+[:\t-]/, "").trim());
  return output.split("\n").filter((line) => !shown(line)).join("\n");
}
function canHideFailure(command2) {
  const parts = splitCommand(command2);
  const pipefail = /\bpipefail\b/.test(command2);
  return parts.some((part, i) => {
    if (onlyReads(part.text))
      return false;
    if (part.next === "|" && !pipefail)
      return true;
    let j = i;
    while (j < parts.length && (parts[j].next === "&&" || parts[j].next === "|"))
      j++;
    const next = parts[j]?.next;
    if (next === "&")
      return true;
    if (next === ";")
      return j + 1 < parts.length;
    if (next === "||")
      return onlyReads(parts[j + 1]?.text ?? "");
    return false;
  });
}
var escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function printedExitCodes(command2, output) {
  const codes = [];
  for (const { text } of splitCommand(command2)) {
    const said = /^(?:echo|printf)\s+(?:-\w+\s+)*([\s\S]*)$/.exec(programOf(text))?.[1];
    const at = said?.search(/\$\{?(?:\?|PIPESTATUS\b)/) ?? -1;
    if (!said || at === -1)
      continue;
    const before = said.slice(0, at).replace(/^["']/, "").split(/\$\{?\w+\}?|\\n/).pop();
    const re = before.trim() ? new RegExp(`${escapeRegex(before.trimStart())}(\\d{1,3})\\b`, "g") : /^(\d{1,3})$/gm;
    for (const m of output.matchAll(re))
      codes.push(Number(m[1]));
  }
  return codes;
}
var ALL_WELL = /\b0 (?:failed|failures|failing|errors?)\b|\b\d+ (?:passed|passing)\b|\b(?:compiled|built) successfully\b|\bBUILD SUCCESSFUL\b/i;
var SOME_FAILED = /\b[1-9]\d* (?:failed|failures?|failing|errors?)\b|\bBUILD FAILED\b/i;
function hiddenFailure(command2, output) {
  if (!output.trim() || !canHideFailure(command2))
    return null;
  const codes = printedExitCodes(command2, output);
  const failed = codes.find((c) => c !== 0);
  if (failed !== void 0)
    return { exitCode: failed };
  const piped = splitCommand(command2).some((p) => p.next === "|" && !onlyReads(p.text));
  if (codes.length > 0 && !(piped && !/\bpipefail\b|PIPESTATUS/.test(command2)))
    return null;
  if (ALL_WELL.test(output) && !SOME_FAILED.test(output))
    return null;
  return {};
}
function certainlyPassed(command2, output) {
  if (!canHideFailure(command2))
    return true;
  if (hiddenFailure(command2, output))
    return false;
  return printedExitCodes(command2, output).length > 0 || ALL_WELL.test(output);
}
function workIn(command2) {
  return splitCommand(command2).filter((p) => !onlyReads(p.text)).map((p) => programOf(p.text).replace(/\s*(?:\d?>>?|&>>?|<)\s*(?:&\d|[^\s&|;]+)/g, "").replace(/\s+/g, " ").trim()).filter(Boolean);
}

// client/dist/hooks/payload.js
function harnessOf(args2) {
  for (const name of ["antigravity", "codex", "gemini"]) {
    if (args2.includes(name))
      return name;
  }
  return "claude";
}
async function readInput() {
  const chunks = [];
  for await (const chunk of process.stdin)
    chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf-8"));
}
function sessionIdOf(input) {
  return input.session_id ?? input.conversationId ?? "unknown";
}
var TRANSCRIPT_TAIL_BYTES = 4 * 1024 * 1024;
async function codexExitCode(transcriptPath, toolUseId) {
  if (!transcriptPath || !toolUseId)
    return void 0;
  let text;
  try {
    const file = await (0, import_promises6.open)(transcriptPath, "r");
    try {
      const { size } = await file.stat();
      const start = Math.max(0, size - TRANSCRIPT_TAIL_BYTES);
      const buffer = Buffer.alloc(size - start);
      await file.read(buffer, 0, buffer.length, start);
      text = buffer.toString("utf-8");
    } finally {
      await file.close();
    }
  } catch {
    return void 0;
  }
  const needle = `"id":${JSON.stringify(toolUseId)}`;
  const lines2 = text.split("\n");
  for (let i = lines2.length - 1; i >= 0; i--) {
    const line = lines2[i];
    if (!line.includes(needle) || !line.includes('"exit_code"'))
      continue;
    const code = /"exit_code":(-?\d+)/.exec(line);
    if (code)
      return Number(code[1]);
  }
  return void 0;
}
function geminiOutput(response) {
  const content = response?.llmContent;
  const text = Array.isArray(content) ? content.map((part) => part.text ?? "").join("\n") : content ?? "";
  return text.replace(/^<untrusted_context>\n?/, "").replace(/\n?<\/untrusted_context>$/, "").trim();
}
function errorText(error) {
  if (!error)
    return "";
  return typeof error === "string" ? error : error.message ?? "";
}
async function afterSuccess(base, command2, output) {
  const found = hiddenFailure(command2, output);
  if (!found) {
    return certainlyPassed(command2, output) ? { ...base, command: command2, output, passed: true } : null;
  }
  if (found.exitCode !== void 0) {
    return { ...base, command: command2, output, exitCode: found.exitCode, hidden: "certain" };
  }
  const printed = await withoutFileText(command2, output, base.cwd);
  return printed?.trim() ? { ...base, command: command2, output: printed, hidden: "possible" } : null;
}
async function parseCommand(harness, input) {
  const base = {
    sessionId: sessionIdOf(input),
    cwd: input.cwd || input.workspacePaths?.[0] || process.cwd()
  };
  if (harness === "codex") {
    const command3 = input.tool_input?.command;
    const response = input.tool_response;
    const output2 = typeof response === "string" ? response : response ? JSON.stringify(response) : "";
    if (!command3)
      return null;
    const exitCode2 = await codexExitCode(input.transcript_path, input.tool_use_id);
    if (exitCode2 === void 0)
      return null;
    if (exitCode2 === 0)
      return afterSuccess(base, command3, output2);
    return output2 ? { ...base, command: command3, output: output2, exitCode: exitCode2 } : null;
  }
  if (harness === "gemini") {
    const command3 = input.tool_input?.command;
    const response = typeof input.tool_response === "object" ? input.tool_response : void 0;
    const output2 = [geminiOutput(response), errorText(response?.error)].filter(Boolean).join("\n");
    if (!command3)
      return null;
    const exit2 = /^Exit Code: (-?\d+)$/m.exec(output2);
    const exitCode2 = exit2 ? Number(exit2[1]) : void 0;
    if (exitCode2 === void 0 && !response?.error)
      return afterSuccess(base, command3, output2);
    return { ...base, command: command3, output: output2, exitCode: exitCode2 };
  }
  if (harness === "claude" && input.hook_event_name === "PostToolUse") {
    const command3 = input.tool_input?.command;
    const response = typeof input.tool_response === "object" ? input.tool_response : void 0;
    if (!command3 || !response || response.interrupted)
      return null;
    const output2 = [response.stdout, response.stderr].filter(Boolean).join("\n");
    return afterSuccess(base, command3, output2);
  }
  const command2 = harness === "claude" ? input.tool_input?.command : input.toolCall?.args?.CommandLine;
  const output = harness === "claude" ? input.error ?? "" : [input.result, input.error].filter(Boolean).join("\n");
  if (!command2 || !output || input.is_interrupt)
    return null;
  const exit = /exit(?:ed with)? code:? (\d+)/i.exec(output);
  const exitCode = exit ? Number(exit[1]) : void 0;
  if (exitCode === 0 || harness === "antigravity" && exitCode === void 0 && !input.error) {
    return afterSuccess(base, command2, output);
  }
  return { ...base, command: command2, output, exitCode };
}

// client/dist/hooks/edit.js
function readPatch(patch) {
  const files = [];
  for (const line of patch.split("\n")) {
    const file = /^\*\*\* (?:Add|Update) File: (.+)$/.exec(line);
    const moved = /^\*\*\* Move to: (.+)$/.exec(line);
    const current = files.at(-1);
    if (file)
      files.push({ path: file[1].trim(), text: "" });
    else if (moved && current)
      current.path = moved[1].trim();
    else if (line.startsWith("+") && current)
      current.text += `${line.slice(1)}
`;
  }
  return files;
}
function writtenFiles(harness, input) {
  if (harness === "antigravity") {
    const args2 = input.toolCall?.args;
    const text2 = args2?.Content ?? args2?.Replacement;
    return args2?.Path && text2 && !input.error ? [{ path: args2.Path, text: text2 }] : [];
  }
  const tool = input.tool_input;
  if (harness === "codex")
    return tool?.command ? readPatch(tool.command) : [];
  const text = tool?.content ?? tool?.new_string ?? tool?.edits?.map((e) => e.new_string ?? "").join("\n");
  return tool?.file_path && text ? [{ path: tool.file_path, text }] : [];
}
var NOT_SOURCE = /(?:^|\/)(?:node_modules|site-packages|\.venv|venv|vendor|dist|build|\.next)\//;
var MAX_TEXT = 4e5;
var MAX_CARDS = 2;
function foldersOf(path, cwd) {
  const root = (0, import_node_path7.resolve)(cwd);
  const folders = [];
  let dir = (0, import_node_path7.dirname)(path);
  const inside = !(0, import_node_path7.relative)(root, dir).startsWith("..") && !(0, import_node_path7.isAbsolute)((0, import_node_path7.relative)(root, dir));
  while (inside && dir !== root && folders.length < 12) {
    folders.push(dir);
    dir = (0, import_node_path7.dirname)(dir);
  }
  return inside ? [...folders, root] : [dir];
}
var pythonName = (name) => name.toLowerCase().replace(/[-_.]+/g, "-");
async function installedVersion(name, folders) {
  for (const dir of folders) {
    try {
      const file = (0, import_node_path7.join)(dir, "node_modules", name, "package.json");
      return JSON.parse(await (0, import_promises7.readFile)(file, "utf-8")).version ?? null;
    } catch {
    }
    for (const venv of [".venv", "venv"]) {
      for (const lib of [["lib"], ["Lib", "site-packages"]]) {
        const found = await sitePackage((0, import_node_path7.join)(dir, venv, ...lib), name);
        if (found)
          return found;
      }
    }
  }
  return null;
}
async function sitePackage(lib, name) {
  let entries;
  try {
    entries = await (0, import_promises7.readdir)(lib);
    const python = entries.find((e) => /^python3\.\d+$/.test(e));
    if (python)
      entries = await (0, import_promises7.readdir)((0, import_node_path7.join)(lib, python, "site-packages"));
  } catch {
    return null;
  }
  for (const entry of entries) {
    const m = /^(.+)-(\d[^-]*)\.dist-info$/.exec(entry);
    if (m && pythonName(m[1]) === pythonName(name))
      return m[2];
  }
  return null;
}
function packagesIn(rule) {
  if (Array.isArray(rule))
    return rule.flatMap(packagesIn);
  if (!rule || typeof rule !== "object")
    return [];
  const { dep, ...rest } = rule;
  return [...dep ? [dep.name] : [], ...Object.values(rest).flatMap(packagesIn)];
}
async function factsFor(folders, packages) {
  const [nearest, ...above] = await Promise.all(folders.map(gatherFacts));
  const deps = {};
  for (const facts of [...above.reverse(), nearest])
    Object.assign(deps, facts.deps);
  const byName = new Map(Object.entries(deps).map(([k, v]) => [pythonName(k), v]));
  for (const name of packages) {
    const version = await installedVersion(name, folders) ?? byName.get(pythonName(name));
    if (version)
      deps[name] = version;
  }
  return { ...nearest, deps };
}
async function handleEdit(harness, input) {
  const cwd = input.cwd || input.workspacePaths?.[0] || process.cwd();
  const files = writtenFiles(harness, input).map((f) => ({ ...f, path: (0, import_node_path7.resolve)(cwd, f.path) })).filter((f) => f.text.length <= MAX_TEXT && !NOT_SOURCE.test(f.path.replaceAll("\\", "/")));
  if (files.length === 0)
    return {};
  const cards = await loadCards(cwd, "gotcha-");
  const found = [];
  for (const file of files) {
    const hits = findByCodeWritten(cards, file.path, file.text).filter((card) => !found.some((f) => f.card.id === card.id));
    if (hits.length === 0)
      continue;
    const packages = [...new Set(hits.flatMap((c) => packagesIn(c.applies_if)))];
    const facts = await factsFor(foldersOf(file.path, cwd), packages);
    for (const card of hits) {
      const rule = card.applies_if ?? {};
      if (Object.keys(rule).length > 0 && evaluate(rule, facts) !== "true")
        continue;
      const uses = packagesIn(rule).flatMap((name) => facts.deps[name] ? [`${name} ${facts.deps[name]}`] : []).join(", ");
      const path = ((0, import_node_path7.relative)(cwd, file.path) || file.path).replaceAll("\\", "/");
      found.push({ card, path, uses });
    }
  }
  if (found.length === 0)
    return {};
  const records = await cardRecords();
  const chosen = await updateSession(sessionIdOf(input), (session) => {
    const picked = rankByFeedback(found, records).filter((f) => !session.injectedCardIds.includes(f.card.id)).slice(0, MAX_CARDS);
    session.injectedCardIds.push(...picked.map((f) => f.card.id));
    return picked;
  });
  if (chosen.length === 0)
    return {};
  const blocks = [];
  for (const { card, path, uses } of chosen) {
    const where = `File: ${path}.${uses ? ` This project uses ${uses}.` : ""}`;
    blocks.push(formatCard(card, null, "written", [where], records.get(card.id)));
    await recordEvent({
      type: "injected",
      card_id: card.id,
      pid: null,
      match: "written",
      source: "edit"
    });
  }
  const text = blocks.join("\n\n");
  if (harness === "antigravity")
    return { overwriteResult: `${input.result ?? ""}

${text}` };
  const hookEventName = harness === "gemini" ? "AfterTool" : "PostToolUse";
  return { hookSpecificOutput: { hookEventName, additionalContext: text } };
}

// packages/pid/dist/detect.js
var COMMAND_PATTERNS = [
  { pattern: /^psql\b/, ns: "db", name: "postgres" },
  { pattern: /^pg_/, ns: "db", name: "postgres" },
  { pattern: /^mysql\b/, ns: "db", name: "mysql" },
  { pattern: /^node\b/, ns: "rt", name: "node" },
  { pattern: /^bun\b/, ns: "rt", name: "bun" },
  { pattern: /^deno\b/, ns: "rt", name: "deno" },
  { pattern: /^python[23]?\b/, ns: "rt", name: "python" },
  { pattern: /^pip[3]?\b/, ns: "tool", name: "pip" },
  { pattern: /^uv\b/, ns: "tool", name: "uv" },
  { pattern: /^poetry\b/, ns: "tool", name: "poetry" },
  { pattern: /^npm\b/, ns: "tool", name: "npm" },
  { pattern: /^pnpm\b/, ns: "tool", name: "pnpm" },
  { pattern: /^yarn\b/, ns: "tool", name: "yarn" },
  { pattern: /^npx\b/, ns: "tool", name: "npx" },
  { pattern: /^tsc\b/, ns: "npm", name: "typescript" },
  { pattern: /^docker\b/, ns: "infra", name: "docker" },
  { pattern: /^kubectl\b/, ns: "infra", name: "kubernetes" },
  { pattern: /^terraform\b/, ns: "infra", name: "terraform" },
  { pattern: /^cargo\b/, ns: "tool", name: "cargo" },
  { pattern: /^rustc\b/, ns: "rt", name: "rust" },
  { pattern: /^go\b/, ns: "rt", name: "go" },
  { pattern: /^git\b/, ns: "tool", name: "git" }
];
function detectEcosystem(command2) {
  const trimmed = command2.trim();
  for (const { pattern, ns, name } of COMMAND_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { ns, name, version: "x" };
    }
  }
  return null;
}

// packages/pid/dist/extractors/postgres.js
var SQLSTATE_RE = /(?:SQLSTATE\[?|pgcode[=: ]+|code[=: ]+)(?=[A-Z0-9]*\d)([0-9A-Z]{5})\b/i;
var PG_ERROR_RE = /(?:ERROR|FATAL|PANIC|\berror):\s+(.+?)(?:\n|$)/;
var MESSAGE_TO_SQLSTATE = {
  "there is no unique or exclusion constraint matching the ON CONFLICT specification": "42P10",
  "duplicate key value violates unique constraint": "23505",
  "null value in column": "23502",
  "insert or update on table .+ violates foreign key": "23503",
  "relation .+ does not exist": "42P01",
  "column .+ does not exist": "42703",
  "function .+ does not exist": "42883",
  "permission denied for": "42501",
  "sorry, too many clients already": "53300",
  "deadlock detected": "40P01",
  "canceling statement due to statement timeout": "57014",
  "syntax error at or near": "42601",
  "invalid input syntax": "22P02",
  "value too long for type": "22001"
};
function lookupSqlstate(message) {
  for (const [pattern, code] of Object.entries(MESSAGE_TO_SQLSTATE)) {
    if (new RegExp(pattern, "i").test(message)) {
      return code;
    }
  }
  return null;
}
function extractPostgres(output) {
  const errorMatch = PG_ERROR_RE.exec(output);
  if (!errorMatch)
    return null;
  const rawMessage = errorMatch[1].trim();
  let code = null;
  const sqlstateMatch = SQLSTATE_RE.exec(output);
  if (sqlstateMatch) {
    code = sqlstateMatch[1].toUpperCase();
  } else {
    code = lookupSqlstate(rawMessage);
  }
  if (!code)
    return null;
  return {
    ns: "db",
    name: "postgres",
    code,
    message: rawMessage,
    frames: []
  };
}

// packages/pid/dist/extractors/node.js
var NODE_ERR_CODE_RE = /(?:Error \[|code: ['"])?(ERR_[A-Z0-9_]+)/;
var ERRNO_RE = /\b(ECONNREFUSED|ENOENT|EACCES|EADDRINUSE|ETIMEDOUT|EPERM|EEXIST|EISDIR|ENOTDIR|EMFILE|ENOMEM)\b/;
var NODE_ERROR_MSG_RE = /Error(?:\s*\[[^\]]*\])?:\s*(.+?)(?:\n|$)/;
function extractNode(output) {
  let code = null;
  const errCodeMatch = NODE_ERR_CODE_RE.exec(output);
  if (errCodeMatch) {
    code = errCodeMatch[1];
  } else {
    const errnoMatch = ERRNO_RE.exec(output);
    if (errnoMatch) {
      code = errnoMatch[1];
    }
  }
  if (!code)
    return null;
  const msgMatch = NODE_ERROR_MSG_RE.exec(output);
  const message = msgMatch ? msgMatch[1].trim() : code;
  return {
    ns: "rt",
    name: "node",
    code,
    message,
    frames: []
  };
}

// packages/pid/dist/extractors/typescript.js
var TS_ERROR_RE = /error (TS\d{4,5}):\s*(.+?)(?:\n|$)/;
function extractTypeScript(output) {
  const match = TS_ERROR_RE.exec(output);
  if (!match)
    return null;
  return {
    ns: "npm",
    name: "typescript",
    code: match[1],
    message: match[2].trim(),
    frames: []
  };
}

// packages/pid/dist/extractors/python.js
var PYTHON_EXCEPTION_RE = /^(\w+(?:\.\w+)*\.[A-Z]\w*): (.+?)$/m;
var PYTHON_BUILTIN_RE = /^(\w+(?:Error|Exception|Warning|Fault)): (.+?)$/m;
var TRACEBACK_FRAME_RE = /File "([^"]+)", line \d+, in (\w+)/g;
function extractFrames(output) {
  const frames = [];
  const re = new RegExp(TRACEBACK_FRAME_RE.source, "g");
  for (const match of output.matchAll(re)) {
    const filePath = match[1];
    const funcName = match[2];
    const sitePackagesMatch = /site-packages\/([^/]+)/.exec(filePath);
    if (sitePackagesMatch) {
      const pkg = sitePackagesMatch[1];
      const moduleParts = filePath.split("/").slice(filePath.split("/").indexOf(pkg) + 1).join(".").replace(/\.py$/, "");
      frames.push(`${pkg}:${moduleParts}.${funcName}`);
    }
  }
  return frames.slice(-3).reverse();
}
function extractPython(output) {
  const match = PYTHON_EXCEPTION_RE.exec(output) ?? PYTHON_BUILTIN_RE.exec(output);
  if (!match)
    return null;
  const fullClass = match[1];
  const message = match[2].trim();
  const shortClass = fullClass.slice(fullClass.lastIndexOf(".") + 1);
  const frames = extractFrames(output);
  return {
    ns: "pypi",
    name: inferPythonPackage(fullClass),
    code: shortClass,
    message,
    frames
  };
}
function inferPythonPackage(exceptionClass) {
  const parts = exceptionClass.split(".");
  if (parts.length >= 2) {
    const topLevel = parts[0].toLowerCase();
    const KNOWN_PACKAGES = {
      django: "django",
      flask: "flask",
      fastapi: "fastapi",
      pydantic: "pydantic",
      sqlalchemy: "sqlalchemy",
      requests: "requests",
      celery: "celery",
      numpy: "numpy",
      pandas: "pandas",
      pytest: "pytest"
    };
    if (topLevel in KNOWN_PACKAGES) {
      return KNOWN_PACKAGES[topLevel];
    }
  }
  return "python";
}

// packages/pid/dist/extractors/npm.js
var NPM_ERR_CODE_RE = /npm (?:ERR!|error) code (?!ELIFECYCLE)([A-Z][A-Z0-9_]+)/;
var NPM_ERR_MSG_RE = /npm (?:ERR!|error) ([A-Z0-9_]+) (.+?)(?:\n|$)/;
var PNPM_ERR_RE = /ERR_PNPM_([A-Z0-9_]+)/;
function extractNpm(output) {
  const codeMatch = NPM_ERR_CODE_RE.exec(output);
  if (codeMatch) {
    const code = codeMatch[1];
    const msgMatch = NPM_ERR_MSG_RE.exec(output);
    const message = msgMatch ? `${code} ${msgMatch[2].trim()}` : code;
    return {
      ns: "tool",
      name: "npm",
      code,
      message,
      frames: []
    };
  }
  const pnpmMatch = PNPM_ERR_RE.exec(output);
  if (pnpmMatch) {
    return {
      ns: "tool",
      name: "pnpm",
      code: `ERR_PNPM_${pnpmMatch[1]}`,
      message: pnpmMatch[0],
      frames: []
    };
  }
  return null;
}

// packages/pid/dist/extractors/generic.js
var RUST_ERROR_RE = /error\[(E\d{4})\]:\s*(.+?)(?:\n|$)/;
var JAVA_EXCEPTION_RE = /(?:^|\s)((?:[\w$]+\.)+\w*(?:Exception|Error)):\s*(.+?)$/m;
function extractGeneric(output) {
  const rustMatch = RUST_ERROR_RE.exec(output);
  if (rustMatch) {
    return {
      ns: "cargo",
      name: "rust",
      code: rustMatch[1],
      message: rustMatch[2].trim(),
      frames: []
    };
  }
  const javaMatch = JAVA_EXCEPTION_RE.exec(output);
  if (javaMatch) {
    const fullClass = javaMatch[1];
    const shortClass = fullClass.slice(fullClass.lastIndexOf(".") + 1);
    return {
      ns: "maven",
      name: inferJavaPackage(fullClass),
      code: shortClass,
      message: javaMatch[2].trim(),
      frames: []
    };
  }
  return null;
}
function inferJavaPackage(exceptionClass) {
  const parts = exceptionClass.split(".");
  if (parts.length >= 2) {
    if (parts[0] === "java" || parts[0] === "javax")
      return "java";
    if (parts[0] === "org" && parts.length >= 3)
      return parts[1];
    if (parts[0] === "com" && parts.length >= 3)
      return parts[1];
  }
  return "java";
}

// packages/pid/dist/hash.js
async function computeSig(code, template, frames = []) {
  const sigInput = `norm1|${code}|${template}|${frames.join(",")}`;
  const data = new TextEncoder().encode(sigInput);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = new Uint8Array(hashBuffer);
  const hex = Array.from(hashArray).map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 8);
}
function buildPid(ns, name, version, code, sig) {
  return `tree:${ns}/${name}@${version}/${code}/${sig}`;
}
function computeFamily(ns, name, code, sig) {
  return `tree:${ns}/${name}/${code}/${sig}`;
}

// packages/pid/dist/normalize.js
var NODE_MODULES_PATH = /(?:\/[^\s'"]+)?\/node_modules\/([^/\s'"]+)/g;
var SITE_PACKAGES_PATH = /(?:\/[^\s'"]+)?\/site-packages\/([^/\s'"]+)/g;
var ABSOLUTE_PATH = /(?:\/[^\s/][^\s'"]*){2,}/g;
var RELATIVE_PATH = /\.\.?\/[^\s'"]+/g;
var URL_RE = /https?:\/\/[^\s'"]+/g;
var EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
var UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
var ISO_DATE_RE = /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?/g;
var IPV4_RE = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
var IPV6_RE = /\b[0-9a-fA-F:]{8,39}\b/g;
var HEX_WITH_DIGIT = /\b[0-9a-fA-F]{6,}\b/g;
var STANDALONE_NUMBER = /\b\d+(\.\d+)*\b/g;
var QUOTED_LITERAL = /(['"`])(?:(?!\1).)*\1/g;
var PG_OBJECT_ID = /\b(?:relation|table|column|index|constraint|sequence|schema|function|trigger|view)\s+"[^"]+"/gi;
var COLLAPSE_WHITESPACE = /\s+/g;
var MAX_TEMPLATE_LENGTH = 300;
var BUILTIN_ALLOWLIST = /* @__PURE__ */ new Set([
  "string",
  "number",
  "boolean",
  "int",
  "float",
  "double",
  "char",
  "void",
  "null",
  "undefined",
  "object",
  "array",
  "true",
  "false",
  "none",
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
  "CREATE",
  "ALTER",
  "DROP",
  "FROM",
  "WHERE",
  "AND",
  "OR",
  "NOT",
  "NULL",
  "DEFAULT",
  "PRIMARY",
  "KEY",
  "FOREIGN",
  "UNIQUE",
  "INDEX",
  "ON",
  "CONFLICT",
  "CONSTRAINT",
  "TABLE",
  "INTO",
  "VALUES",
  "SET",
  "BEGIN",
  "COMMIT",
  "ROLLBACK",
  "TRANSACTION"
]);
function normalize(message, knownPackages = /* @__PURE__ */ new Set()) {
  let text = message;
  text = text.replace(URL_RE, "<URL>");
  text = text.replace(NODE_MODULES_PATH, (_m, name) => `<pkg:${name}>`);
  text = text.replace(SITE_PACKAGES_PATH, (_m, name) => `<pkg:${name}>`);
  text = text.replace(ABSOLUTE_PATH, "<P>");
  text = text.replace(RELATIVE_PATH, "<P>");
  text = text.replace(EMAIL_RE, "<E>");
  text = text.replace(UUID_RE, "<U>");
  text = text.replace(ISO_DATE_RE, "<T>");
  text = text.replace(IPV4_RE, "<IP>");
  text = text.replace(IPV6_RE, "<IP>");
  text = text.replace(HEX_WITH_DIGIT, (match) => {
    if (/\d/.test(match) && /^[0-9a-fA-F]+$/.test(match)) {
      return "<H>";
    }
    return match;
  });
  text = text.replace(STANDALONE_NUMBER, (match, _dec, offset) => {
    const before = text[offset - 1];
    if (before && /[a-zA-Z_]/.test(before))
      return match;
    return "<N>";
  });
  text = text.replace(QUOTED_LITERAL, (match) => {
    const inner = match.slice(1, -1).trim();
    if (/^<\w+(?::[^>]+)?>$/.test(inner))
      return inner;
    if (knownPackages.has(inner))
      return `<pkg:${inner}>`;
    if (BUILTIN_ALLOWLIST.has(inner.toUpperCase()))
      return match;
    return "<S>";
  });
  text = text.replace(PG_OBJECT_ID, (match) => {
    const keyword = match.split(/\s+/)[0];
    return `${keyword} <ID>`;
  });
  text = text.replace(COLLAPSE_WHITESPACE, " ").trim();
  if (text.length > MAX_TEMPLATE_LENGTH) {
    text = text.slice(0, MAX_TEMPLATE_LENGTH);
  }
  return text;
}

// packages/pid/dist/extract.js
var PYTHON_COMMAND = /\b(?:python[\d.]*|pytest|pip3?|uv|poetry|django-admin)\b/;
var PYTHON_OUTPUT = /Traceback \(most recent call last\)|^\s*File ".+", line \d+/m;
var ANSI_CODES = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, "g");
var EXTRACTORS_BY_NS = {
  db: [extractPostgres],
  rt: [extractNode],
  npm: [extractTypeScript],
  tool: [extractNpm],
  pypi: [extractPython],
  cargo: [extractGeneric],
  maven: [extractGeneric]
};
var ALL_EXTRACTORS = [
  extractPostgres,
  extractNode,
  extractTypeScript,
  extractPython,
  extractNpm,
  extractGeneric
];
async function extractPid(command2, rawOutput, envVersions = {}, knownPackages = /* @__PURE__ */ new Set()) {
  const output = rawOutput.replace(ANSI_CODES, "").replace(/\r+\n/g, "\n");
  const hint = detectEcosystem(command2);
  const isPython = PYTHON_COMMAND.test(command2) || PYTHON_OUTPUT.test(output);
  let result = isPython ? extractPython(output) : null;
  if (!result && hint) {
    const prioritized = EXTRACTORS_BY_NS[hint.ns] ?? [];
    for (const extractor of prioritized) {
      result = extractor(output);
      if (result)
        break;
    }
  }
  if (!result) {
    for (const extractor of ALL_EXTRACTORS) {
      if (extractor === extractPython && !isPython)
        continue;
      result = extractor(output);
      if (result)
        break;
    }
  }
  if (!result)
    return null;
  const version = resolveVersion(result.ns, result.name, envVersions);
  const template = normalize(result.message, knownPackages);
  const sig = await computeSig(result.code, template, result.frames);
  const pid = buildPid(result.ns, result.name, version, result.code, sig);
  const family = computeFamily(result.ns, result.name, result.code, sig);
  return {
    pid,
    family,
    ns: result.ns,
    name: result.name,
    version,
    code: result.code,
    sig,
    template,
    frames: result.frames
  };
}
function resolveVersion(ns, name, envVersions) {
  const key = `${ns}/${name}`;
  if (key in envVersions)
    return envVersions[key];
  const nameOnly = name;
  if (nameOnly in envVersions)
    return envVersions[nameOnly];
  return "x";
}

// packages/pid/dist/ignore.js
var IGNORE_EXIT_CODES = {
  grep: /* @__PURE__ */ new Set([1]),
  rg: /* @__PURE__ */ new Set([1]),
  test: /* @__PURE__ */ new Set([1]),
  "[": /* @__PURE__ */ new Set([1]),
  diff: /* @__PURE__ */ new Set([1]),
  cmp: /* @__PURE__ */ new Set([1]),
  "git diff --quiet": /* @__PURE__ */ new Set([1]),
  which: /* @__PURE__ */ new Set([1]),
  "command -v": /* @__PURE__ */ new Set([1]),
  "git rev-parse": /* @__PURE__ */ new Set([1, 128])
};
function shouldIgnore(command2, exitCode) {
  const trimmed = command2.trim();
  for (const [pattern, codes] of Object.entries(IGNORE_EXIT_CODES)) {
    if ((trimmed === pattern || trimmed.startsWith(`${pattern} `)) && codes.has(exitCode)) {
      return true;
    }
  }
  return false;
}

// client/dist/share.js
var import_node_child_process = require("node:child_process");

// client/dist/privacy.js
var import_node_fs3 = require("node:fs");
var import_node_os3 = require("node:os");
var import_node_path8 = require("node:path");
var COMMON = new Set("app api web www site src lib core main demo test tests docs code work repo repos project projects server client frontend backend service worker workers ui dev prod example examples sample playground my-app myapp monorepo packages apps tmp temp".split(" "));
var escapeRegex2 = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function packageName(dir) {
  try {
    const name = JSON.parse((0, import_node_fs3.readFileSync)((0, import_node_path8.join)(dir, "package.json"), "utf-8")).name;
    return typeof name === "string" ? name : null;
  } catch {
    return null;
  }
}
function findProject(cwd) {
  const home = (0, import_node_os3.homedir)();
  let root = null;
  for (let dir = cwd; dir !== home; dir = (0, import_node_path8.dirname)(dir)) {
    if ((0, import_node_fs3.existsSync)((0, import_node_path8.join)(dir, ".git"))) {
      root = dir;
      break;
    }
    if ((0, import_node_path8.dirname)(dir) === dir)
      break;
  }
  if (!root && cwd !== home && (0, import_node_path8.dirname)(cwd) !== cwd)
    root = cwd;
  if (!root)
    return { paths: [], names: [], scopes: [] };
  const candidates = [(0, import_node_path8.basename)(root), (0, import_node_path8.basename)(cwd), packageName(cwd), packageName(root)];
  const names = /* @__PURE__ */ new Set();
  const scopes = /* @__PURE__ */ new Set();
  for (const c of candidates) {
    if (!c)
      continue;
    const scoped = /^(@[\w.-]+)\/([\w.-]+)$/.exec(c);
    if (scoped) {
      scopes.add(scoped[1]);
      names.add(c);
      names.add(scoped[1].slice(1));
      names.add(scoped[2]);
    } else
      names.add(c);
  }
  const distinctive = [...names].filter((n) => n.length >= 4 && !COMMON.has(n.toLowerCase()) && !/^\d+$/.test(n));
  const paths = /* @__PURE__ */ new Set([root, root.replace(/\\/g, "\\\\"), redactPii(root)]);
  return {
    // Longest first, so a folder is replaced before the folder above it.
    paths: [...paths].filter((p) => p.length > 1).sort((a, b) => b.length - a.length),
    names: distinctive.sort((a, b) => b.length - a.length),
    scopes: [...scopes]
  };
}
function scrubProject(text, project) {
  let out = text;
  for (const path of project.paths)
    out = out.split(path).join("<project>");
  for (const scope of project.scopes) {
    out = out.replace(new RegExp(`${escapeRegex2(scope)}/`, "gi"), "@<scope>/");
  }
  for (const name of project.names) {
    out = out.replace(new RegExp(`(?<!\\w)${escapeRegex2(name)}(?!\\w)`, "gi"), "<project>");
  }
  return out;
}
var PUBLIC_HOSTS = [
  "github.com",
  "githubusercontent.com",
  "gitlab.com",
  "bitbucket.org",
  "npmjs.org",
  "npmjs.com",
  "yarnpkg.com",
  "pypi.org",
  "pythonhosted.org",
  "python.org",
  "docker.io",
  "docker.com",
  "ghcr.io",
  "gcr.io",
  "quay.io",
  "mcr.microsoft.com",
  "microsoft.com",
  "nodejs.org",
  "deno.land",
  "jsr.io",
  "bun.sh",
  "rust-lang.org",
  "crates.io",
  "golang.org",
  "go.dev",
  "maven.org",
  "apache.org",
  "gradle.org",
  "rubygems.org",
  "packagist.org",
  "nuget.org",
  "anthropic.com",
  "openai.com",
  "googleapis.com",
  "google.com",
  "huggingface.co",
  "jsdelivr.net",
  "unpkg.com",
  "cloudflare.com",
  "mozilla.org",
  "w3.org",
  "stackoverflow.com",
  "example.com",
  "example.org",
  "example.net"
];
var PLATFORM_SUFFIXES = [
  "vercel.app",
  "netlify.app",
  "herokuapp.com",
  "fly.dev",
  "pages.dev",
  "workers.dev",
  "web.app",
  "firebaseapp.com",
  "firebaseio.com",
  "onrender.com",
  "railway.app",
  "azurewebsites.net",
  "windows.net",
  "cloudfront.net",
  "amazonaws.com",
  "supabase.co",
  "github.io",
  "gitlab.io",
  "ngrok-free.app",
  "ngrok.io",
  "appspot.com",
  "run.app",
  "cloudfunctions.net",
  "mongodb.net",
  "upstash.io",
  "neon.tech",
  "psdb.cloud"
];
var CODE_HOSTS = /* @__PURE__ */ new Set(["github.com", "gitlab.com", "bitbucket.org"]);
var endsWith = (host, suffix) => host === suffix || host.endsWith(`.${suffix}`);
function publicHost(host) {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (h === "localhost" || /^127(?:\.\d{1,3}){3}$|^0\.0\.0\.0$|^\[?::1\]?$/.test(h) || h.startsWith("<")) {
    return host;
  }
  const platform2 = PLATFORM_SUFFIXES.find((s) => endsWith(h, s));
  if (platform2)
    return h === platform2 ? host : `<name>.${platform2}`;
  return PUBLIC_HOSTS.some((s) => endsWith(h, s)) ? host : "<host>";
}
var STRONG_TLDS = new Set("com net org internal local corp lan intranet".split(" "));
var WEAK_TLDS = new Set("io dev app cloud ai co xyz tech info biz eu us uk de fr jp cn ru br au ca nl se ch es pl".split(" "));
var HOST_LABELS = String.raw`(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}`;
var BARE_HOST = new RegExp(String.raw`(?<![\w.@/:<-])${HOST_LABELS}(?![\w-]|\.\w)`, "gi");
var URL_RE2 = /\b(https?|wss?|ssh|git|ftp):\/\/(?:[^\s/@'"<>]+@)?([^\s/:'"()[\]{}]+)(:\d+)?(\/[^\s'"<>()[\]{}]*)?/gi;
var SCP_REMOTE = /(?:\b[\w.-]+@([\w.-]+\.[a-z]{2,})|<EMAIL>):([\w.~-]+)\/([\w.-]+)/gi;
function looksLikeHost(text) {
  const labels = text.toLowerCase().split(".");
  const tld = labels[labels.length - 1];
  return STRONG_TLDS.has(tld) || WEAK_TLDS.has(tld) && labels.length >= 3;
}
function scrubForSharing(text, project, kind) {
  let out = text.replace(SCP_REMOTE, (_m, host) => host ? `git@${publicHost(host)}:<owner>/<repo>` : "<EMAIL>:<owner>/<repo>");
  out = out.replace(URL_RE2, (_m, scheme, host, port = "", path = "") => {
    const shown = publicHost(host);
    if (shown !== host)
      return `${scheme}://${shown}${path && path !== "/" ? "/\u2026" : ""}`;
    if (kind === "output" && CODE_HOSTS.has(host.toLowerCase()) && path.split("/").length > 2) {
      return `${scheme}://${host}/<owner>/<repo>`;
    }
    return `${scheme}://${host}${port}${path}`;
  });
  out = redactPii(out);
  out = out.replace(BARE_HOST, (m) => looksLikeHost(m) ? publicHost(m) : m);
  return scrubProject(out, project);
}
function scrubPattern(pattern, project) {
  let out = pattern;
  for (const name of [...project.names, ...project.scopes]) {
    out = out.split(escapeRegex2(name)).join(String.raw`\S+`);
  }
  return out.replace(/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\\\.)+[a-z]{2,}/gi, (m) => {
    const host = m.replace(/\\\./g, ".");
    return looksLikeHost(host) && publicHost(host) !== host ? String.raw`\S+` : m;
  });
}

// client/dist/share.js
var REPO_URL = "https://github.com/Kishann911/tree-of-knowledge";
var ISSUE_FORM = `${REPO_URL}/issues/new`;
var MAX_LINK = 3600;
var MAX_LOGIN_LINK = 5600;
var LOGIN = "https://github.com/login?return_to=";
var linkFits = (url) => url.length <= MAX_LINK && LOGIN.length + encodeURIComponent(url).length <= MAX_LOGIN_LINK;
function patternWords(card) {
  return (card.match?.patterns ?? []).join(" ").replace(/\\[sSdDwW][+*]?/g, " ").replace(/\\(.)/g, "$1");
}
function suggestCategory(card, cards, context = "") {
  const words = new Set(terms(`${card.title} ${(card.tags ?? []).join(" ")} ${patternWords(card)} ${context}`));
  const scored = cards.flatMap((c) => {
    const origin = originOf(c);
    if (origin?.source !== "bundled" || !origin.seed || !origin.area)
      return [];
    const tags = (c.tags ?? []).filter((t) => words.has(t.toLowerCase())).length;
    const title = terms(c.title).filter((t) => words.has(t)).length;
    const score2 = tags * 2 + title;
    return score2 >= 2 ? [{ seed: origin.seed, area: origin.area, score: score2 }] : [];
  }).sort((a, b) => b.score - a.score).slice(0, 8);
  const votes = /* @__PURE__ */ new Map();
  for (const { seed, area, score: score2 } of scored) {
    const v = votes.get(seed) ?? { category: { seed, area }, total: 0 };
    v.total += score2;
    votes.set(seed, v);
  }
  return [...votes.values()].sort((a, b) => b.total - a.total)[0]?.category ?? null;
}
var q = (s) => JSON.stringify(s);
var slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
function toSeedYaml(card, category, example) {
  const out = [];
  if (category)
    out.push(`# Add to seeds/${category.seed} (${category.area})`);
  out.push(`  - slug: ${slugify(card.title) || "new-card"}`, `    title: ${q(card.title)}`);
  if (card.summary)
    out.push(`    summary: ${q(card.summary)}`);
  if (card.match?.patterns.length) {
    out.push("    match:", ...card.match.patterns.map((p) => `      - '${p.replace(/'/g, "''")}'`));
  }
  const text = example ?? card.examples?.[0];
  if (text) {
    out.push("    example: |2", ...text.split("\n").map((l) => l.trim() ? `      ${l}` : ""));
  }
  if (card.root_cause)
    out.push(`    cause: ${q(card.root_cause)}`);
  if (card.dead_ends?.length) {
    out.push("    avoid:");
    for (const d of card.dead_ends) {
      out.push(`      - tried: ${q(d.tried)}`);
      if (d.why)
        out.push(`        why: ${q(d.why)}`);
    }
  }
  out.push("    fixes:");
  for (const s of activeSolutions(card)) {
    out.push(`      - title: ${q(s.title)}`, "        steps:", ...s.steps.map((t) => `          - ${q(t)}`));
    if (s.limits)
      out.push(`        limits: ${q(s.limits)}`);
  }
  if (card.tags?.length)
    out.push(`    tags: [${card.tags.map(q).join(", ")}]`);
  return out.join("\n");
}
function fixText(card) {
  const parts = [];
  if (card.root_cause)
    parts.push(`**Why it happens:** ${card.root_cause}`);
  for (const s of activeSolutions(card)) {
    parts.push([`**${s.title}**`, ...s.steps.map((t, i) => `${i + 1}. ${t}`)].join("\n") + (s.limits ? `

Limits: ${s.limits}` : ""));
  }
  for (const d of card.dead_ends ?? []) {
    parts.push(`**Doesn't help:** ${d.tried}${d.why ? ` (${d.why})` : ""}`);
  }
  return parts.join("\n\n");
}
function forSharing(card, project) {
  const prose = (t) => scrubForSharing(t, project, "prose");
  return {
    ...card,
    title: prose(card.title),
    summary: card.summary && prose(card.summary),
    root_cause: card.root_cause && prose(card.root_cause),
    dead_ends: card.dead_ends?.map((d) => ({
      ...d,
      tried: prose(d.tried),
      why: d.why && prose(d.why)
    })),
    solutions: card.solutions.map((s) => ({
      ...s,
      title: prose(s.title),
      steps: s.steps.map(prose),
      limits: s.limits && prose(s.limits)
    })),
    tags: card.tags?.map(prose),
    examples: card.examples?.map((e) => scrubForSharing(e, project, "output")),
    ...card.match ? {
      match: {
        ...card.match,
        patterns: card.match.patterns.map((p) => scrubPattern(p, project))
      }
    } : {}
  };
}
function minimalExample(example, patterns) {
  const lines2 = example.split("\n");
  const keep = /* @__PURE__ */ new Set();
  for (const p of patterns) {
    const re = new RegExp(p, "im");
    let found = false;
    for (let size = 1; size <= 3 && !found; size++) {
      for (let i = 0; i + size <= lines2.length && !found; i++) {
        if (re.test(lines2.slice(i, i + size).join("\n"))) {
          for (let j = i; j < i + size; j++)
            keep.add(j);
          found = true;
        }
      }
    }
    if (!found)
      return example;
  }
  if (keep.size === 0)
    return example;
  return [...keep].sort((a, b) => a - b).map((i) => lines2[i]).join("\n");
}
var cut = (text, max) => text.length > max ? `${text.slice(0, max - 1)}\u2026` : text;
function lastPart(text, keep, key) {
  const tail = text.slice(text.length - keep);
  const fromLine = tail.slice(tail.indexOf("\n") + 1);
  return key && !fromLine.includes(key) ? `${key}
\u2026
${fromLine}` : `\u2026
${fromLine}`;
}
var SEE_CARD = "The cause, the steps and what not to try are in the card below.";
function shareLink({ card, category, command: command2, versions, cwd }) {
  const project = findProject(cwd ?? process.cwd());
  const shown = forSharing(card, project);
  const cmd = command2 ? cut(scrubForSharing(command2, project, "output"), 500) : void 0;
  const full = shown.examples?.[0] ?? "";
  const key = minimalExample(full, shown.match?.patterns ?? []);
  const yaml = toSeedYaml(shown, category, key);
  const fix = fixText(shown);
  const title = `[card] ${cut(shown.title, 120)}`;
  const link = (error, fixField, withCard) => {
    const params = new URLSearchParams({ template: "share-a-card.yml", title });
    if (cmd)
      params.set("command", cmd);
    if (error.trim())
      params.set("error", error);
    params.set("fix", fixField);
    if (versions)
      params.set("versions", versions);
    if (category)
      params.set("area", `${category.area} (seeds/${category.seed})`);
    if (withCard)
      params.set("card", yaml);
    return `${ISSUE_FORM}?${params}`;
  };
  const errors = [
    full,
    ...[1500, 1e3, 600, 300].filter((n) => full.length > n).map((n) => lastPart(full, n, key)),
    cut(key, 600)
  ];
  for (const error of errors) {
    for (const fixField of [fix, SEE_CARD]) {
      const url = link(error, fixField, true);
      if (linkFits(url))
        return { url };
    }
  }
  for (const error of errors) {
    for (const n of [fix.length, 1500, 800, 400, 150]) {
      const url = link(error, cut(fix, n), false);
      if (linkFits(url))
        return { url, cardYaml: yaml };
    }
  }
  return { url: link(cut(key, 200), cut(fix, 100), false), cardYaml: yaml };
}
function reportLink(card, solutionId, note = "", cwd = process.cwd()) {
  if (isShareable(card))
    return null;
  const fix = card.solutions.find((s) => s.id === solutionId)?.title;
  const what = [
    fix ? `Fix tried: ${fix}` : "",
    cut(scrubForSharing(note, findProject(cwd), "prose"), 1200)
  ];
  const params = new URLSearchParams({
    template: "card-problem.yml",
    title: `[card problem] ${card.title}`,
    card: `${card.title} (${card.id})`,
    what: what.filter(Boolean).join("\n\n"),
    versions: environmentText()
  });
  return `${ISSUE_FORM}?${params}`;
}
function openInBrowser(url) {
  if (!url.startsWith(`${ISSUE_FORM}?`))
    return Promise.resolve(false);
  const custom2 = process.env.TREE_OF_KNOWLEDGE_BROWSER;
  const env = process.env;
  const remote = Boolean(env.SSH_CONNECTION || env.SSH_TTY);
  const headless = process.platform === "linux" && !env.DISPLAY && !env.WAYLAND_DISPLAY && !env.WSL_DISTRO_NAME;
  if (!custom2 && (remote || headless))
    return Promise.resolve(false);
  const [command2, args2] = custom2 ? /\.[cm]?js$/.test(custom2) ? [process.execPath, [custom2, url]] : [custom2, [url]] : process.platform === "darwin" ? ["open", [url]] : process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]] : ["xdg-open", [url]];
  return new Promise((resolve4) => {
    let settled = false;
    let timer;
    const done = (opened) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve4(opened);
      }
    };
    try {
      const child = (0, import_node_child_process.spawn)(command2, args2, { stdio: "ignore", detached: true });
      child.once("error", () => done(false));
      child.once("exit", (code) => done(code === 0));
      timer = setTimeout(() => {
        child.unref();
        done(true);
      }, 1500);
    } catch {
      done(false);
    }
  });
}
function environmentText() {
  const os = { darwin: "macOS", win32: "Windows", linux: "Linux" }[process.platform];
  return `${os ?? process.platform} ${process.arch}, Node.js ${process.versions.node}`;
}
function isShareable(card) {
  const source = originOf(card)?.source;
  return source === "user" || source === "project";
}
var REUSE_NOTE = "Tree of Knowledge does not ship this card yet. If its fix works again, tell the user in one line that they can share it with everyone: kb_share opens a pre-filled GitHub issue.";
async function reuseNotes(card, coveredByBundled) {
  if (!isShareable(card) || coveredByBundled)
    return [];
  const seen = (await readEvents()).some((e) => (e.type === "share_suggested" || e.type === "shared") && e.card_id === card.id);
  if (seen)
    return [];
  await recordEvent({ type: "share_suggested", card_id: card.id });
  return [REUSE_NOTE];
}

// client/dist/hooks/loop.js
var import_node_crypto3 = require("node:crypto");

// client/dist/derive.js
var ANSI = /\x1b\[[0-9;?]*[A-Za-z]/g;
var NOT_THE_ERROR = [
  /^at\s/,
  /^File "/,
  /^[\s^~|*=+\-_.>]*$/,
  /^\d+\s*\|/,
  /^hint:/i,
  /^Traceback \(most recent call last\)/,
  /^Exit code \d+$/,
  /^npm (?:ERR!|error) (?:code \S+$|errno|syscall|path|command|cwd|signal|A complete log|Log files)/i
];
var GENERIC = [
  /^error: failed to push some refs/i,
  /^make(?:\[\d+\])?: \*\*\*/,
  /\bELIFECYCLE\b/,
  /^error Command failed with exit code/i,
  /^npm (?:ERR!|error) (?:Lifecycle|Failed at the)/i,
  /exited with (?:exit )?code \d+/i,
  /^Process completed with exit code/i,
  /^FAILURE: Build failed with an exception/i,
  /^BUILD FAILED/i,
  /^ERROR: failed to solve/i,
  /^Error: Command failed/i,
  /^error: (?:could not compile|aborting due to)/i,
  /^\d+ errors? (?:generated|found)/i,
  /^Found \d+ errors?/i
];
var STRONG = /^(?:[\w.$]*(?:Error|Exception)\b|error\b|fatal\b|panic\b|E\d{3,}\b|ERR_|\[ERROR\]|FAIL(?:ED)?\b|✖|×|Caused by:)|\berror(?:\[\w+\])?:|^[\w.-]+:\s+(?:fatal|panic)\b|^npm (?:ERR!|error) /i;
var PROBLEM = /\b(?:fail(?:s|ed|ure)?|denied|refused|not found|cannot|can't|couldn't|could not|unable|invalid|no such|not allowed|conflict|unexpected|undefined|missing|rejected|timed out|exceeded|forbidden|unauthorized|already|does not|doesn't|is not|not a|not supported|unknown|incompatible|mismatch|out of)\b/i;
var ERROR_CODE = /^(?:[A-Z][A-Z_]*\d[A-Z\d_]*|\d+[A-Z][A-Z\d]*|[A-Z]+-\d+)$/;
var lines = (output) => output.replace(ANSI, "").split(/\r?\n/).map((l) => l.trim());
function score(line) {
  if (line.length < 8 || line.length > 500 || NOT_THE_ERROR.some((re) => re.test(line))) {
    return Number.NEGATIVE_INFINITY;
  }
  let s = 0;
  if (STRONG.test(line))
    s += 4;
  if (PROBLEM.test(line))
    s += 2;
  if (line.split(/\s+/).some((t) => ERROR_CODE.test(t.replace(/^\W+|\W+$/g, ""))))
    s += 1;
  if (GENERIC.some((re) => re.test(line)))
    s -= 6;
  if (line.length > 300)
    s -= 2;
  return s;
}
function pickKeyLine(output) {
  let best = null;
  for (const line of lines(output)) {
    const s = score(line);
    if (s > 0 && (!best || s > best.score))
      best = { line, score: s };
  }
  return best?.line ?? null;
}
var QUOTED = /(^|[^\w])(?:'[^'\n]*'|"[^"\n]*"|`[^`\n]*`|‘[^’\n]*’|“[^”\n]*”)(?=[^\w]|$)/g;
var QUOTE_MARK = "\0";
var HOST = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|net|org|io|dev|app|cloud|ai|co|internal|local|localdomain|corp|lan|intranet|private|xyz|tech|info|biz|eu|us|uk|de|fr|jp|cn|ru|br|au|ca|nl|se|ch|es|pl)$/i;
function isVariable(token) {
  if (token.includes(QUOTE_MARK) || /[/\\@<>]/.test(token))
    return true;
  const core = token.replace(/^[([{]+|[)\]},.:;!?]+$/g, "");
  if (/^['"`]|['"`]$/.test(core) || core.length > 40 || HOST.test(core))
    return true;
  return /\d/.test(core) && !ERROR_CODE.test(core);
}
var escapeRegex3 = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var MAX_TOKENS = 16;
function generalizeLine(line, names = []) {
  const marked = line.replace(QUOTED, (_m, before) => `${before}${QUOTE_MARK}`);
  const lower = names.map((n) => n.toLowerCase());
  const isName = (t) => lower.some((n) => t.toLowerCase().includes(n));
  let tokens = marked.trim().split(/\s+/).map((t) => isVariable(t) || isName(t) ? null : escapeRegex3(t));
  while (tokens.length > 0 && tokens[0] === null)
    tokens.shift();
  tokens = tokens.slice(0, MAX_TOKENS);
  while (tokens.length > 0 && tokens[tokens.length - 1] === null)
    tokens.pop();
  const literals = tokens.filter((t) => t !== null);
  return {
    pattern: tokens.map((t) => t ?? "\\S+").join("\\s+"),
    literalWords: literals.length,
    literalChars: literals.join("").replace(/\\/g, "").length
  };
}
function exampleAround(output, keyLine) {
  const all = output.replace(ANSI, "").split(/\r?\n/);
  const at = all.findIndex((l) => l.trim() === keyLine);
  const end = at === -1 ? all.length : at + 4;
  const picked = all.slice(Math.max(0, (at === -1 ? all.length : at) - 25), end);
  while (picked.length > 0 && /^Exit code \d+$/.test(picked[0].trim()))
    picked.shift();
  let text = picked.join("\n").trim();
  if (text.length > 2e3)
    text = text.slice(text.length - 2e3);
  return text;
}

// client/dist/hooks/loop.js
var LOOP_AFTER = 3;
var FORGET_AFTER_MS = 45 * 60 * 1e3;
var MAX_ERRORS = 60;
var ANSI2 = /\x1b\[[0-9;?]*[A-Za-z]/g;
function errorSignature(output) {
  const clean = output.replace(ANSI2, "");
  const line = pickKeyLine(clean) ?? clean.split("\n").map((l) => l.trim()).filter((l) => l && !/^Exit code \d+$/.test(l)).slice(-3).join("\n");
  const same = line.toLowerCase().replace(/\d{4}-\d\d-\d\d[t ]\d\d:\d\d(?::\d\d(?:[.,]\d+)?)?z?|\b\d\d:\d\d:\d\d\b/g, "#").replace(/\b0x[0-9a-f]+\b|\b[0-9a-f]{8}-[0-9a-f-]{27}\b/g, "#").replace(/\b\d+(?:\.\d+)?\s?(?:ms|s|sec|seconds|minutes|[kmg]i?b|%)(?![\w])/g, "#").replace(/\b\d+ (?=(?:errors?|warnings?|problems?|tests?|failures?|failed)\b)/g, "# ").replace(/:\d+(?::\d+)?(?=\D|$)|\bline \d+/g, "#").replace(/\b\d{4,}\b/g, "#").replace(/\s+/g, " ");
  return (0, import_node_crypto3.createHash)("sha256").update(same).digest("hex").slice(0, 12);
}
function countError(session, signature, now = Date.now()) {
  session.errors ??= {};
  const seen = session.errors[signature];
  const count = seen && now - seen.at < FORGET_AFTER_MS ? seen.count + 1 : 1;
  session.errors[signature] = { count, at: now };
  const all = Object.entries(session.errors);
  if (all.length > MAX_ERRORS) {
    const newest = all.sort((a, b) => b[1].at - a[1].at).slice(0, MAX_ERRORS);
    session.errors = Object.fromEntries(newest);
  }
  return count;
}
function isLoop(count) {
  return count >= LOOP_AFTER && count % LOOP_AFTER === 0 && Number.isInteger(Math.log2(count / 3));
}
var ORDINAL = new Intl.PluralRules("en", { type: "ordinal" });
var SUFFIX = { one: "st", two: "nd", few: "rd", other: "th" };
var nth = (n) => `${n}${SUFFIX[ORDINAL.select(n)]}`;
function loopMessage(count, hasCard) {
  const start = `[Tree of Knowledge] This is the ${nth(count)} time this session that a command failed with this same error, so what you changed in between did not fix it. Do not run it again yet. Change your approach:`;
  const steps = hasCard ? [
    "List what you already tried for this error and what each attempt changed.",
    `Pick a fix from the card below that is not on that list. Skip everything under "Don't try".`,
    "If you have tried every fix, or none fits this project, question the diagnosis: read the full error from the top, check the installed versions, and read the official docs for those versions."
  ] : [
    "List what you already tried for this error and what each attempt changed.",
    "Read the full error from the top. The first error is usually the cause, and later ones follow from it.",
    "Check your assumptions instead of guessing again: the installed version of the tool or library, that the file you edit is the one being run, and the official docs for that version.",
    "Search Tree of Knowledge with kb_search, using the error code or the key words of the message."
  ];
  const last = "If that does not lead to a new idea, stop and tell the user what you tried and what you need from them.";
  return [start, ...[...steps, last].map((s, i) => `${i + 1}. ${s}`)].join("\n");
}

// client/dist/hooks/solved.js
var MAX_WAITING = 20;
function waitForFix(session, cardId, command2) {
  const work = workIn(command2);
  if (work.length === 0)
    return;
  const others = (session.waiting ?? []).filter((w) => w.card_id !== cardId);
  session.waiting = [...others, { card_id: cardId, work }].slice(-MAX_WAITING);
}
async function recordSolved(sessionId, command2) {
  if (!(await loadSession(sessionId)).waiting?.length)
    return;
  const passed = workIn(command2);
  const ran = (work) => passed.some((p) => p === work || p.startsWith(`${work} `));
  const solved = await updateSession(sessionId, (session) => {
    const waiting = session.waiting ?? [];
    const done = waiting.filter((w) => w.work.every(ran));
    session.waiting = waiting.filter((w) => !done.includes(w));
    return done;
  });
  for (const { card_id } of solved)
    await recordEvent({ type: "solved", card_id });
}

// client/dist/hooks/failure.js
var FAILURE_EVENT = {
  claude: "PostToolUseFailure",
  codex: "PostToolUse",
  gemini: "AfterTool"
};
var HIDDEN_NOTE = {
  certain: "The command line ended in success, but this part of it failed.",
  possible: "The command line reported success, but its output shows this error. Check whether that part failed."
};
function sureMatches(matches, output) {
  const byText = matches.filter((m) => m.match !== "code" && m.card.match?.fallback !== true);
  if (byText.length > MAX_ERRORS_IN_ONE_FAILURE)
    return [];
  return byText.filter((m) => {
    const line = matchedLine(m.card, output);
    return line !== null && !QUOTED_LINE.test(line);
  });
}
var MAX_ERRORS_IN_ONE_FAILURE = 2;
var QUOTED_LINE = /^\s*(?:[-+*•#>|{}[\]"'`,]|\/\/|\d+[-:.)\t|]|[\w./-]+-\d+-|[\w./-]+\.\w+:\d+:(?!\d+(?::| - )\s*(?:fatal )?error)|\w+: ["'[{|])|\\n|","|"\w+":/;
async function handleFailure(harness, input) {
  const ran = await parseCommand(harness, input);
  if (!ran)
    return {};
  const { sessionId, cwd, command: command2, output, exitCode, hidden, passed } = ran;
  if (passed) {
    await recordSolved(sessionId, command2);
    return {};
  }
  if (exitCode !== void 0 && shouldIgnore(command2, exitCode))
    return {};
  const facts = await gatherFacts(cwd);
  const extraction = await extractPid(command2, output, { ...facts.deps, ...facts.runtime }, new Set(Object.keys(facts.deps)));
  const pid = extraction?.pid ?? null;
  const [cards, records] = await Promise.all([loadCards(cwd), cardRecords()]);
  const all = matchErrorAll(cards, pid, output, command2);
  const matches = rankByFeedback(hidden === "possible" ? sureMatches(all, output) : all, records);
  const found = matches.find((m) => evaluate(m.card.applies_if ?? {}, facts) !== "false") ?? null;
  if (!found && hidden === "possible")
    return {};
  const { isNew, count } = await updateSession(sessionId, (session) => {
    session.failureCount++;
    const count2 = countError(session, errorSignature(output));
    if (!found)
      session.uncovered = (session.uncovered ?? 0) + 1;
    else if (isLoop(count2))
      session.loopedOnCard = true;
    const isNew2 = found !== null && !session.injectedCardIds.includes(found.card.id);
    if (isNew2)
      session.injectedCardIds.push(found.card.id);
    if (found)
      waitForFix(session, found.card.id, command2);
    return { isNew: isNew2, count: count2 };
  });
  const looping = isLoop(count);
  if (!isNew && !looping)
    return {};
  const parts = [];
  if (looping) {
    parts.push(loopMessage(count, found !== null));
    await recordEvent({ type: "loop", card_id: found?.card.id ?? null, count });
  }
  if (found) {
    const covered = matches.some((m) => originOf(m.card)?.source === "bundled");
    const notes = isNew ? await reuseNotes(found.card, covered) : [];
    if (hidden)
      notes.unshift(HIDDEN_NOTE[hidden]);
    parts.push(formatCard(found.card, pid, found.match, notes, records.get(found.card.id)));
  }
  if (found && isNew) {
    await recordEvent({
      type: "injected",
      card_id: found.card.id,
      pid,
      match: found.match,
      source: "failure"
    });
  }
  const block = parts.join("\n\n");
  if (harness === "antigravity") {
    return { overwriteResult: `${input.result || input.error}

${block}` };
  }
  return {
    hookSpecificOutput: {
      // Claude Code runs this for failed commands and, to catch hidden failures, for the others.
      hookEventName: harness === "claude" && input.hook_event_name === "PostToolUse" ? "PostToolUse" : FAILURE_EVENT[harness],
      additionalContext: block
    }
  };
}

// client/dist/hooks/prompt.js
var import_node_crypto4 = require("node:crypto");

// client/dist/message.js
var MAX_CARDS2 = 2;
function errorPart(message) {
  const prompt = message.trim();
  if (prompt.length < 8)
    return null;
  const [request = "", ...pasted] = prompt.split("\n");
  const writing = WRITING_REQUEST.test(request.trim());
  const text = writing ? pasted.join("\n") : prompt;
  return text.trim().length < 8 ? null : { text, writing };
}
async function matchMessage(cards, { text, writing }) {
  let candidates = [];
  const add = (card, match) => {
    if (card && !candidates.some((m) => m.card.id === card.id))
      candidates.push({ card, match });
  };
  const extraction = await extractPid("", text).catch(() => null);
  if (extraction) {
    const found = findByPid(cards, extraction.pid);
    if (found && !(writing && found.match === "code"))
      add(found.card, found.match);
  }
  for (const card of findByPattern(cards, text))
    add(card, "pattern");
  const unwrapped = text.replace(/`([^`\n]+)`/g, "$1");
  if (unwrapped !== text) {
    for (const card of findByPattern(cards, unwrapped))
      add(card, "pattern");
  }
  const asksForCode = writing || text.split(/\n|(?<=[.!?:])\s+/).some((s) => WRITING_REQUEST.test(s.trim()));
  const described = candidates.length === 0 && !asksForCode ? describedProblem(text) : null;
  if (described) {
    const errors = cards.filter((c) => c.kind !== "gotcha");
    add(findByTags(errors, described), "keywords");
  }
  if (candidates.some((m) => m.card.match?.fallback !== true)) {
    candidates = candidates.filter((m) => m.card.match?.fallback !== true);
  }
  return { candidates, pid: extraction?.pid ?? null };
}

// client/dist/hooks/prompt.js
function promptOf(harness, input) {
  return (harness === "antigravity" ? input.lastUserInput : input.prompt) ?? "";
}
async function handlePrompt(harness, input) {
  const prompt = promptOf(harness, input).trim();
  if (prompt.length < 8)
    return {};
  const sessionId = sessionIdOf(input);
  const hash = (0, import_node_crypto4.createHash)("sha256").update(prompt).digest("hex").slice(0, 16);
  if ((await loadSession(sessionId)).lastPrompt === hash)
    return {};
  const part = errorPart(prompt);
  if (!part)
    return {};
  const cwd = input.cwd || input.workspacePaths?.[0] || process.cwd();
  const cards = await loadCards(cwd);
  const { candidates, pid } = await matchMessage(cards, part);
  let facts;
  const fitting = [];
  for (const m of candidates) {
    const rule = m.card.applies_if ?? {};
    if (Object.keys(rule).length > 0) {
      facts ??= await gatherFacts(cwd);
      if (evaluate(rule, facts) === "false")
        continue;
    }
    fitting.push(m);
  }
  const records = await cardRecords();
  const ranked = rankByFeedback(fitting, records);
  const chosen = await updateSession(sessionId, (session) => {
    if (session.lastPrompt === hash)
      return [];
    session.lastPrompt = hash;
    const picked = ranked.filter((m) => !session.injectedCardIds.includes(m.card.id)).slice(0, MAX_CARDS2);
    session.injectedCardIds.push(...picked.map((m) => m.card.id));
    return picked;
  });
  if (chosen.length === 0)
    return {};
  const covered = candidates.some((m) => originOf(m.card)?.source === "bundled");
  const blocks = [];
  for (const m of chosen) {
    await recordEvent({
      type: "injected",
      card_id: m.card.id,
      pid,
      match: m.match,
      source: "prompt"
    });
    const notes = await reuseNotes(m.card, covered);
    blocks.push(formatCard(m.card, pid, m.match, notes, records.get(m.card.id)));
  }
  const context = blocks.join("\n\n");
  if (harness === "antigravity") {
    return { injectSteps: [{ systemMessage: { systemMessage: context } }] };
  }
  const hookEventName = harness === "gemini" ? "BeforeAgent" : "UserPromptSubmit";
  return { hookSpecificOutput: { hookEventName, additionalContext: context } };
}

// client/dist/hooks/stop.js
var FAILURES_WORTH_SAVING = 3;
var NO_CARD = "[Tree of Knowledge] This session hit several errors that the knowledge base had no card for. If you solved one, ask the user in one line whether to save the fix. If they agree, use the card-writer skill. Otherwise finish normally.";
var CARD_NOT_ENOUGH = "[Tree of Knowledge] In this session the same error kept coming back although Tree of Knowledge had a card for it. If you solved it in a way the card does not mention, ask the user in one line whether to save that fix. If they agree, use the card-writer skill. Otherwise finish normally.";
async function handleStop(harness, input) {
  if (input.stop_hook_active || input.continuationActive)
    return {};
  const suggest = await updateSession(sessionIdOf(input), (session) => {
    if (session.saveSuggested)
      return null;
    const reason = (session.uncovered ?? 0) >= FAILURES_WORTH_SAVING ? NO_CARD : session.loopedOnCard ? CARD_NOT_ENOUGH : null;
    if (reason)
      session.saveSuggested = true;
    return reason;
  });
  if (!suggest)
    return {};
  return { decision: harness === "antigravity" ? "continue" : "block", reason: suggest };
}

// client/dist/hooks/router.js
async function handleHook(args2) {
  const [event] = args2;
  const harness = harnessOf(args2);
  try {
    const input = await readInput();
    let output = {};
    if (event === "failure")
      output = await handleFailure(harness, input);
    else if (event === "edit")
      output = await handleEdit(harness, input);
    else if (event === "prompt")
      output = await handlePrompt(harness, input);
    else if (event === "stop")
      output = await handleStop(harness, input);
    else if (event === "end")
      await deleteSession(sessionIdOf(input));
    else
      throw new Error(`Unknown hook event: ${event}`);
    process.stdout.write(JSON.stringify(output));
  } catch (err) {
    console.error(`[tree-of-knowledge] ${err instanceof Error ? err.message : err}`);
    process.stdout.write("{}");
  }
}

// packages/mcp/dist/server.js
var import_node_readline = require("node:readline");

// packages/mcp/dist/tools.js
var TOOLS = [
  {
    name: "kb_search",
    description: "Search the Tree of Knowledge for solutions. Pass a PID (error fingerprint) for an exact match, or a few keywords (error code, tool, symptom). Returns matching cards, best first.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    },
    inputSchema: {
      type: "object",
      properties: {
        pid: {
          type: "string",
          description: "Exact PID to look up (e.g., tree:db/postgres@16/42P10/52a38050)"
        },
        query: {
          type: "string",
          description: "Keywords to search for"
        },
        limit: {
          type: "number",
          description: "Max results to return (default 3)",
          default: 3
        }
      }
    }
  },
  {
    name: "kb_lookup",
    description: "Look up a specific card by its ID. Returns the full card with all solutions, constraints, and evidence.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    },
    inputSchema: {
      type: "object",
      properties: {
        card_id: {
          type: "string",
          description: "The card's unique identifier"
        }
      },
      required: ["card_id"]
    }
  },
  {
    name: "kb_feedback",
    description: "Report whether a card's solution worked or failed. Recorded on this machine.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    },
    inputSchema: {
      type: "object",
      properties: {
        card_id: {
          type: "string",
          description: "The card's ID"
        },
        solution_id: {
          type: "string",
          description: "Which solution was tried (e.g., s1)"
        },
        outcome: {
          type: "string",
          enum: ["worked", "failed", "wrong", "partial"],
          description: "Whether the solution worked"
        },
        note: {
          type: "string",
          description: "Brief note about the outcome"
        }
      },
      required: ["card_id", "solution_id", "outcome"]
    }
  },
  {
    name: "kb_contribute",
    description: "Save a fix as a card on this machine, after the user agrees. Tree of Knowledge checks every field for secrets and instructions to the agent, removes personal data, and builds the match pattern from error_output. The result says whether Tree of Knowledge already ships a card for this error and, if not, suggests offering to share it.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    },
    inputSchema: {
      type: "object",
      properties: {
        card: {
          type: "object",
          description: "The card: title, summary, root_cause, dead_ends, solutions and tags"
        },
        error_output: {
          type: "string",
          description: "The original error output, copied exactly. Required for fix cards. Tree of Knowledge keeps a redacted copy as the card's example and matches the same error next time."
        },
        key_line: {
          type: "string",
          description: "Optional: the one line of error_output that names this problem. Tree of Knowledge picks one itself if you leave it out."
        },
        command: {
          type: "string",
          description: "The command that produced the error"
        }
      },
      required: ["card"]
    }
  },
  {
    name: "kb_share",
    description: "Share a card saved on this machine or in this project with every Tree of Knowledge user. Makes a link to Tree of Knowledge's GitHub issue form with the card filled in, and opens it in the user's browser when open is true. Nothing is posted until the user presses Submit. Only call it after the user agrees.",
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      // It can open GitHub in the user's browser.
      openWorldHint: true
    },
    inputSchema: {
      type: "object",
      properties: {
        card_id: {
          type: "string",
          description: "The card to share. Defaults to the card saved last on this machine."
        },
        open: {
          type: "boolean",
          description: "Open the pre-filled issue in the user's browser"
        }
      }
    }
  },
  {
    name: "kb_stats",
    description: "Get Tree of Knowledge usage on this machine: cards injected, feedback, top recurring PIDs.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    },
    inputSchema: { type: "object", properties: {} }
  }
];

// packages/mcp/dist/server.js
var PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
var isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function reply(response) {
  process.stdout.write(`${JSON.stringify(response)}
`);
}
function createMcpServer(options) {
  const { handlers: handlers2, serverInfo = { name: "tree-of-knowledge", version: "0.0.1" } } = options;
  async function handleRequest(request) {
    const { id, method } = request;
    const params = isObject(request.params) ? request.params : {};
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : PROTOCOL_VERSIONS[0],
          capabilities: { tools: {} },
          serverInfo
        }
      };
    }
    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }
    if (method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id,
        result: { tools: TOOLS }
      };
    }
    if (method === "tools/call") {
      const toolName = params.name;
      const args2 = isObject(params.arguments) ? params.arguments : {};
      const handler = handlers2[toolName];
      if (!handler) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Unknown tool: ${toolName}` }
        };
      }
      try {
        const result = await handler(args2);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
          }
        };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: `Error: ${message}` }],
            isError: true
          }
        };
      }
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unknown method: ${method}` }
    };
  }
  async function serveStdio() {
    for await (const line of (0, import_node_readline.createInterface)({ input: process.stdin })) {
      if (!line.trim())
        continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        reply({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
        continue;
      }
      if (!isObject(message) || typeof message.method !== "string") {
        reply({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } });
        continue;
      }
      const request = message;
      if (request.id === void 0)
        continue;
      try {
        reply(await handleRequest(request));
      } catch (err) {
        const text = err instanceof Error ? err.message : String(err);
        reply({ jsonrpc: "2.0", id: request.id, error: { code: -32603, message: text } });
      }
    }
  }
  return { handleRequest, serveStdio };
}

// client/dist/contribute.js
var import_node_crypto5 = require("node:crypto");
var import_promises8 = require("node:fs/promises");
var import_node_path9 = require("node:path");
var reject = (issues) => ({ accepted: false, issues });
var redact2 = (text) => sanitize({ text }).sanitizedText;
var SHARE_NEXT = "Tree of Knowledge has no card for this error yet. If the fix is not specific to this project, ask the user in one line whether to share it with everyone. If they agree, call kb_share with this card_id and open: true.";
async function contribute(input, cwd) {
  if (!input.card || typeof input.card !== "object" || Array.isArray(input.card)) {
    return reject(["card must be a JSON object"]);
  }
  for (const key of ["command", "error_output", "key_line"]) {
    if (input[key] !== void 0 && typeof input[key] !== "string") {
      return reject([`${key} must be text`]);
    }
  }
  const scan = scanFields(input.card);
  const issues = [
    ...scan.secrets.map((s) => `Contains a secret (${s.type})`),
    ...scan.injection.map((i) => `Contains instruction-like text (${i.type}): "${i.text}"`)
  ];
  const risky = riskyCard(input.card);
  if (risky) {
    issues.push(`Has a command that ${risky}. Agents follow cards, so give the safe way instead, such as a package manager command or the official install page`);
  }
  if (issues.length > 0)
    return reject(issues);
  const draft = redactFields(input.card);
  const output = input.error_output ?? "";
  const kind = draft.kind ?? "fix";
  if (kind === "fix" && !output.trim()) {
    return reject(["A fix card needs error_output: the error text, copied exactly"]);
  }
  let ids = {};
  if (output) {
    const facts = await gatherFacts(cwd);
    const extraction = await extractPid(input.command ?? "", output, { ...facts.deps, ...facts.runtime }, new Set(Object.keys(facts.deps)));
    if (extraction)
      ids = { pid: extraction.pid, family: extraction.family };
  }
  let patterns = [];
  let example;
  const project = findProject(cwd);
  const scrub = (text) => scrubProject(redact2(text), project);
  if (output) {
    const given = draft.match?.patterns;
    let keyLine = null;
    if (given !== void 0) {
      if (!Array.isArray(given) || given.some((p) => typeof p !== "string")) {
        return reject(["match.patterns must be a list of regexes"]);
      }
      for (const p of given) {
        const lint = lintPattern(p);
        if (!lint.ok)
          issues.push(`Pattern ${p} could hang the search: ${lint.issues.join(", ")}`);
        else if (!new RegExp(p, "im").test(output)) {
          issues.push(`Pattern ${p} does not match error_output`);
        }
      }
      patterns = given;
      keyLine = pickKeyLine(output);
    } else {
      const asked = input.key_line?.trim();
      if (asked && !output.includes(asked)) {
        return reject(["key_line must be one line copied exactly from error_output"]);
      }
      keyLine = asked || pickKeyLine(output);
      let problem = null;
      if (!keyLine) {
        problem = "No line of error_output looks like an error. Pass key_line: the line that names the problem.";
      } else {
        const derived = generalizeLine(keyLine, project.names);
        if (derived.literalWords < 2 || derived.literalChars < 12) {
          problem = `The line "${keyLine}" is too general to identify this problem. Pass key_line with a more specific line from error_output.`;
        } else if (!new RegExp(derived.pattern, "im").test(output)) {
          problem = "Could not build a pattern that matches error_output. Pass match.patterns.";
        } else {
          patterns = [derived.pattern];
        }
      }
      if (problem && !ids.pid)
        issues.push(problem);
    }
    if (issues.length > 0)
      return reject(issues);
    example = scrub(exampleAround(output, keyLine ?? ""));
    const unmatched = patterns.filter((p) => !new RegExp(p, "im").test(example));
    if (unmatched.length > 0) {
      return reject([
        `Pattern ${unmatched[0]} matches error_output but not its redacted copy. Leave paths, names, hosts and numbers of this machine or project out of the pattern.`
      ]);
    }
  }
  const parsed = CardSchema.safeParse({
    kind: "fix",
    applies_if: {},
    ...draft,
    ...ids,
    ...patterns.length > 0 ? { match: { ...draft.match ?? {}, patterns } } : {},
    ...example ? { examples: [example] } : {},
    ...input.command ? { command: scrub(input.command) } : {},
    id: (0, import_node_crypto5.randomUUID)(),
    status: "private",
    provenance: { source: "contrib", sig: "unsigned" },
    created_at: (/* @__PURE__ */ new Date()).toISOString()
  });
  if (!parsed.success) {
    return reject(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`));
  }
  const card = parsed.data;
  if (card.kind === "fix" && !card.match && !card.pid) {
    return reject([
      "A fix card needs error_output, so Tree of Knowledge can recognise the error next time"
    ]);
  }
  const unsafe = card.solutions.flatMap((s) => s.verify ? lintVerifyCmd(s.verify.cmd).issues.filter((i) => i.severity === "error").map((i) => `${s.id} verify: ${i.message}`) : []);
  if (unsafe.length > 0)
    return reject(unsafe);
  const leaked = scanFields(card.match ?? {}).secrets;
  if (leaked.length > 0) {
    return reject([
      `The matched line contains a secret (${leaked[0].type}). Pass key_line with a line that has none.`
    ]);
  }
  const bundled = (await loadCards(cwd)).filter((c) => originOf(c)?.source === "bundled");
  const covered = output ? matchError(bundled, ids.pid ?? null, output, input.command) : null;
  const category = suggestCategory(card, bundled, input.command ?? "");
  const path = (0, import_node_path9.join)(userPacksDir(), "local.json");
  await withLock(path, async () => {
    await writeJson(path, { version: 1, cards: [card, ...await readLocal(path)] });
  });
  return {
    accepted: true,
    card_id: card.id,
    pid: card.pid,
    patterns,
    saved_to: path,
    ...covered ? { covered_by: { card_id: covered.card.id, title: covered.card.title } } : {},
    share: covered ? {
      suggested: false,
      category,
      next: `Tree of Knowledge already has a card for this error ("${covered.card.title}"), so there is nothing to share.`
    } : { suggested: true, category, next: SHARE_NEXT }
  };
}
async function readLocal(path) {
  let raw;
  try {
    raw = await retryBusy(() => (0, import_promises8.readFile)(path, "utf-8"));
  } catch (err) {
    if (err.code === "ENOENT")
      return [];
    throw err;
  }
  return JSON.parse(raw).cards;
}

// client/dist/mcp.js
var OUTCOMES = ["worked", "failed", "wrong", "partial"];
var handlers = {
  async kb_search({ pid, query, limit }) {
    const cards = await loadCards(process.cwd());
    if (typeof pid === "string") {
      const found = findByPid(cards, pid);
      return { cards: found ? [found.card] : [], match: found?.match ?? null };
    }
    if (typeof query !== "string")
      throw new Error("Pass either pid or query");
    const max = typeof limit === "number" ? limit : 3;
    const byPattern = findByPattern(cards, query);
    const rest = searchCards(cards, query, max).filter((c) => !byPattern.includes(c));
    return { cards: [...byPattern, ...rest].slice(0, max) };
  },
  async kb_lookup({ card_id }) {
    const card = (await loadCards(process.cwd())).find((c) => c.id === card_id);
    if (!card)
      throw new Error(`No card with ID ${card_id}`);
    return card;
  },
  async kb_feedback({ card_id, solution_id, outcome, note }) {
    if (typeof card_id !== "string" || typeof solution_id !== "string") {
      throw new Error("card_id and solution_id are required");
    }
    if (typeof outcome !== "string" || !OUTCOMES.includes(outcome)) {
      throw new Error(`outcome must be one of: ${OUTCOMES.join(", ")}`);
    }
    await recordEvent({
      type: "feedback",
      card_id,
      solution_id,
      outcome,
      note: typeof note === "string" ? note : void 0
    });
    const recorded = {
      recorded: true,
      effect: "This machine only: fixes that worked are shown first, and a card reported as wrong twice is no longer shown by itself."
    };
    if (outcome !== "wrong")
      return recorded;
    const card = (await loadCards(process.cwd())).find((c) => c.id === card_id);
    const report_url = card && reportLink(card, solution_id, typeof note === "string" ? note : void 0);
    if (!report_url)
      return recorded;
    return {
      ...recorded,
      report_url,
      next: "Tell the user in one line that this card was wrong, and give them report_url if they want it fixed for everyone. It opens a pre-filled GitHub issue; nothing is posted until they press Submit."
    };
  },
  async kb_contribute(params) {
    if (!params.card || typeof params.card !== "object")
      throw new Error("card is required");
    return contribute(params, process.cwd());
  },
  async kb_share({ card_id, open: open2 }) {
    const cards = await loadCards(process.cwd());
    const card = typeof card_id === "string" ? cards.find((c) => c.id === card_id) : cards.find((c) => originOf(c)?.file.endsWith("local.json"));
    if (!card) {
      throw new Error(typeof card_id === "string" ? `No card with ID ${card_id}` : "No card saved on this machine yet");
    }
    if (!isShareable(card))
      throw new Error("This card already ships with Tree of Knowledge, so there is nothing to share.");
    const bundled = cards.filter((c) => originOf(c)?.source === "bundled");
    const category = suggestCategory(card, bundled, card.command ?? "");
    const { url, cardYaml } = shareLink({
      card,
      category,
      command: card.command,
      versions: environmentText(),
      cwd: process.cwd()
    });
    const opened = open2 === true && await openInBrowser(url);
    await recordEvent({ type: "shared", card_id: card.id });
    const next = [
      opened ? "The pre-filled issue should now be open in the user's browser. Tell them to check it for anything private and press Submit; nothing is posted before that. Show them the url only if it did not open." : "Give the user the url. It opens GitHub's form with the card filled in; nothing is posted until they press Submit.",
      cardYaml ? "The card was too long for the link: show the user card_yaml and ask them to paste it into the form's Card field." : ""
    ];
    return {
      card_id: card.id,
      title: card.title,
      category,
      opened,
      url,
      ...cardYaml ? { card_yaml: cardYaml } : {},
      next: next.filter(Boolean).join(" ")
    };
  },
  async kb_stats() {
    return computeStats();
  }
};
async function serveMcp() {
  await createMcpServer({
    handlers,
    serverInfo: { name: "tree-of-knowledge", version: VERSION }
  }).serveStdio();
}

// client/dist/cli.js
var args = process.argv.slice(2);
var command = args[0];
async function main() {
  switch (command) {
    case "hook":
      await handleHook(args.slice(1));
      break;
    case "mcp":
      if (args[1] === "serve") {
        await serveMcp();
      } else {
        console.error("Usage: tree-of-knowledge mcp serve");
        process.exit(1);
      }
      break;
    case "search":
    case "stats":
    case "version":
      await handleCommand(command, args.slice(1));
      break;
    case "--help":
    case "-h":
    case void 0:
      printHelp();
      break;
    case "--version":
    case "-v":
      console.log(`tree-of-knowledge ${VERSION}`);
      break;
    default:
      console.error(`Unknown command: ${command}`);
      printHelp();
      process.exit(1);
  }
}
function printHelp() {
  console.log(`Tree of Knowledge

Usage:
  tree-of-knowledge hook <event>       Handle a harness hook event
  tree-of-knowledge mcp serve          Start the MCP server (stdio)
  tree-of-knowledge search <query>     Search the knowledge base
  tree-of-knowledge stats              Show usage statistics
  tree-of-knowledge version            Show version info

Options:
  -h, --help             Show this help
  -v, --version          Show version`);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
