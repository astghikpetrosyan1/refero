"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.matchesSearchTokens = void 0;
function matchesSearchTokens(label, query) {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) {
        return true;
    }
    const haystack = label.toLowerCase();
    return tokens.every(token => haystack.includes(token));
}
exports.matchesSearchTokens = matchesSearchTokens;
//# sourceMappingURL=search-match.js.map