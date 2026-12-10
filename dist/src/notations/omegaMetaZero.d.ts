import Decimal from "break_eternity.js";
import type { DecimalSource } from "break_eternity.js";
import { Notation } from "../baseline/notation.js";
/**
 * Writes numbers as the layers seen in VeproGames's "Omega Meta Zero". Sort of like a mixed radix base, but with Greek letters, alchemical planet symbols, exponent-styled towers of symbols, and more instead of digits and exponents.
 * This notation would be too complicated to explain all at once, so see the info on the parameters to understand each step of the process.
 * (Unless otherwise stated, whenever a parameter that's an array where each entry corresponds to a set of symbols is given less entries than the amount of sets of symbols, the unfilled entries are set to be the same as the last entry that was provided.)
 * @param symbols ( string[][] ) These are the digits of the mixed-radix base. Each entry of symbols is an array of strings used for one position in the base.
 * symbols[n][0] is the digit for 0 in that position, symbols[n][1] is the digit for 1, and so on. Default is
 * [["α", "β", "γ", "δ", "ε", "ζ", "η", "θ", "ι", "κ", "λ", "μ", "ν", "ξ", "ο", "π", "ρ", "σ", "τ", "υ", "φ", "χ", "ψ", "ω",
 * "Α", "Β", "Γ", "Δ", "Ε", "Ζ", "Η", "Θ", "Ι", "Κ", "Λ", "Μ", "Ν", "Ξ", "Ο", "Π", "Ρ", "Σ", "Τ", "Υ", "Φ", "Χ", "Ψ", "Ω"
 * ], ["ϝ", "ϛ", "ͱ", "ϻ", "ϙ", "ͳ", "ϸ"], ["☿", "♀", "♁", "♂", "♃", "♄", "♅", "♆", "♇"]].
 * @param towerHeight ( Decimal | Decimal[] ) Rather than immediately incrementing the next set of symbols after reaching the last symbol of a set, this notation repeats that set of symbols but as an "exponent" on top of the last symbol in its set.
 * This continues until that tower reaches a certain height, and only afterwards does that set of symbols reset and the next set increment. This parameter controls that maximum tower height. If this parameter is a single Decimal,
 * every symbol set has the same maximum height. If it's an array of Decimals, towerHeight[n] is the tower height limit for symbols[n]. Default is 5.
 * @param towerChars ( ([string, string] | boolean )[] ) This parameter controls the characters used to indicate the aforementioned towers. If towerChars[n] is a pair of strings, then for each tower level, towerChars[n][0] goes before the symbol from symbols[n], towerChars[n][1] goes afterwards.
 * If towerChars[n] is a boolean, then a default pair of strings is used: ["s^", ""] for false, ["s<sup>", "</sup>"] for true, where that "s" is replaced with whatever the last symbol of symbols[n] is. Default is false for all entries.
 * @param visibleTowerMax ( number | number[] ) If a tower is taller than this, the tower's entries are concatenated into a "tower iteration" expression. Like with towerHeight, a single number applies to all symbol sets,
 * while an array of numbers has each number correspond to one symbol set. Default is 5.
 * @param toweriterationChars ( [string, string, boolean, Notation][] ) When a tower is tall enough to be concatenated, the entry of this array corresponding to that symbol set is used to express the amount of tower iterations.
 * towerIterationChars[n][0] goes before the amount of iterations, towerIterationChars[n][1] goes after the amount of iterations, towerIterationChars[n][2] is whether the iterations expression goes before or after the symbol atop the tower (before if false, after if true), and towerIterationChars[n][3] is the Notation that the amount of iterations is written in.
 * Default is [["((Ω^)^", ")", false, new DefaultNotation()], ["((ϸ^)^", ")", false, new DefaultNotation()], ["((♇^)^", ")", false, new DefaultNotation()]], though since visibleTowerMax isn't less than towerHeight by default, this parameter doesn't come into play unless one of those parameters is changed from its default.
 * @param symbolAfter ( boolean | boolean[] ) If symbolAfter[n] is true, then the symbol from the next symbol set will go after the current expression instead of before. If a single boolean is provided, all entries are set to that boolean. Default is false.
 * @param parentheses ( [string, string, string, string, string, string][] ) When the nth symbol set is added to the resulting string, parentheses[n][0] goes around the entire expression thus far and parentheses[n][1] goes after, before the new symbol is added.
 * parentheses[n][2] and [n][3] go before and after the new symbol, and parentheses[n][4] and [n][5] go before and after the entire expression after the new symbol is added.
 * The default has ["", "", "", "", "", ""] for parentheses[0] and ["(", ")", "", "", "", ""] for the rest of the entries.
 * @param symbolShown ( ((value : Decimal, index : number, symbolValues : Decimal[], digitIndex : number, decimalPlaceAmount : number, digitValues : Decimal[]) => boolean) | ((value : Decimal, index : number, symbolValues : Decimal[], digitIndex : number, decimalPlaceAmount : number, digitValues : Decimal[]) => boolean)[] )
 * The symbol of the nth symbol set is only shown in the resulting expression if calling symbolShown[n] on the value that symbol represents would return true.
 * If only a single function is provided, all entries are set to that function. The default has (value => true) for symbolShown[0] and (value => value.gt(0)) for the rest of the entries,
 * i.e. the greek letters are always visible but the higher two sets only show up if they're nonzero.
 * Like Array.map(), you can include extra arguments in the function: args[1] will be the symbol set's index (so the first symbol set will have index 0, the second symbol set has index 1, etc.), arg[2] is the entire array of symbol values for that digit,
 * arg[3] is the index of the digit this symbol set is part of (the ones place is index 0, the next larger digit is index 1, etc. If there are decimal places, they have negative index), arg[4] is the amount of decimal digits, and arg[5] is the entire array of digit values.
 * @param brackets ( [string, string, string, string, string, string][] ) After the last symbol set, this notation starts using multiple "digits", where a single "digit" consists of a run of symbols from each set.
 * The entries in brackets are placed around each digit (via the same rules as the entries of parentheses) in a cycle: brackets[0] is used for the last digit, brackets[1] for the second-to-last, brackets[2] for the third-to-last, and so on, looping back to brackets[0] after the last entry.
 * Default is [["", "", "[", "]", "", ""]].
 * @param firstBrackets ( [string, string, string, string, string, string][] ) If this array has any entries, the first few digits use those entries instead of the entries in brackets.
 * Default is [["", "", "", "", "", ""]], i.e. the first digit doesn't have the [] around it but the rest do.
 * @param lastBrackets ( [string, string, string, string, string, string][] ) If this array has any entries, the last few digits use those entries instead of the entries in brackets.
 * Default is [], i.e. there's no special treatment for the last digits.
 * @param reverseDigits ( boolean ) Normally, the largest digit is on the left and the smallest digit is on the right, like in a normal number base.
 * If this parameter is true, the order of the digits is reversed. Default is false.
 * @param maxVisibleDigits ( number ) The maximum amount of digits before the notation switches to scientific form (in which the amount of unshown digits is written as an exponent like in scientific notation). Default is 3.
 * @param expChars ( [string, string, string, string, string, string] ) The characters placed around the exponent in scientific form (using the same rules as parentheses and brackets). Default is ["", "", "{", "}", "", ""].
 * @param expAfter ( boolean ) If this parameter is true, the exponent is written after the digits instead of before. Default is false.
 * @param maxVisibleDigitsInExp ( number ) The amount of digits shown once the expression is in scientific form. Default is 2.
 * @param exponentOffset ( boolean ) If this parameter is false, the exponent is the amount of unwritten digits. If this parameter is true, the exponent is increased to one less than the amount of total digits, as if there was a decimal point after the first digit. Default is true.
 * @param bracketsInExp ( [string, string, string, string, string, string][] ) Same as brackets, but this parameter is used instead once the expression is in scientific form. Is the same as brackets by default.
 * @param firstBracketsInExp ( [string, string, string, string, string, string][] ) Same as firstBrackets, but this parameter is used instead once the expression is in scientific form. Is the same as firstBrackets by default.
 * @param lastBracketsInExp ( [string, string, string, string, string, string][] ) Same as lastBrackets, but this parameter is used instead once the expression is in scientific form. Is the same as lastBrackets by default.
 * @param expInnerNotation ( Notation | null ) If this parameter is null, the exponent is written in this Omega Meta Zero notation itself. If this parameter is a notation, the exponent is written in that notation. Default is null.
 * @param uncertainChar ( string ) If the exponent is so large that the digits cease to be relevant, this string is placed where the digits would be. Default is "◯".
 * @param uncertainThreshold ( Decimal ) If the exponent is equal to or greater than this value, uncertainChar is written instead of the digits. Default is 636152238258658, which matches with the point where the original Omega Meta Zero starts using ◯.
 * @param maxVisibleLayers ( number ) The maximum amount of layers of nested exponents before the notation starts writing the amount of additional layers separately (note that this is a little different from the original Omega Meta Zero, which switches to base-10 hyperscientific at this point). Default is 4.
 * @param layerChars ( [string, string, string, string, string, string] ) The characters placed around the amount of extra exponent layers (using the same rules as expChars). Default is ["", "", "◖", "◗", "", ""].
 * @param layerAfter ( boolean ) If this parameter is true, the amount of layers is written after the rest of the expression instead of before. Default is false.
 * @param maxVisibleLayersPost ( number ) The amount of nested exponent layers shown after the amount of extra layers starts being written separately. Default is 1.
 * @param layerOffset ( boolean ) If this parameter is false, the layer number is the amount of unwritten layers. If this parameter is true, the layer number is increased to one less than the amount of total layers. Default is false.
 * @param layerInnerNotation ( Notation | null ) If this parameter is null, the layer number is written in this Omega Meta Zero notation itself. If this parameter is a notation, the layer number is written in that notation. Default is null.
 * @param layerUncertainChar ( string ) If the layer is so large that the exponent and digits cease to be relevant, this string is placed where the exponent and digits would be. Is the same as uncertainChar by default.
 * @param layerUncertainThreshold ( Decimal ) If the layer amount is equal to or greater than this value, layerUncertainChair is written instead of the exponent and digits. Default is 9e15.
 * @param decimalPlaces ( number ) The amount of digits shown after the ones digit. Default is 0.
 * @param decimalPoint ( [string, string] ) Once all the sub-ones digits are written but before the whole digits are written, decimalPoint[0] goes before the expression, decimalPoint[1] goes after. Default is [";", ""].
 * @param decimalBrackets ( [string, string, string, string, string, string][] ) Same as brackets, but used for sub-ones digits instead. Default is [["", "", "[", "]", "", ""]].
 * @param showDecimalZeroes ( number ) If this number is negative, trailing zero sub-ones digits are not shown. If this number is zero, trailing zero sub-ones digits are only shown if at least one sub-ones digit is nonzero. If this number is positive, training zero sub-ones digits are shown. Default is 1.
 * @param negExpThreshold ( number ) If the amount of leading zero sub-one digits would be at least this, the number is written in scientific form (with a negative exponent) instead. Default is 1.
 * @param negExpChars ( null | [string, string, string, string, string, string] ) If this parameter is not null, then when the exponent is negative, negExpChars is used instead of expChars (and the exponent is written as its absolute value). Default is null.
 * @param negExpAfter ( boolean ) If negExpChars is used instead of expChars, negExpAfter is used instead of expAfter. Default is false.
 * @param recipThreshold ( number ) Numbers too small to write as themselves are written in terms of their reciprocals.
 * If recipThreshold is 0, anything below 1 is written in terms of its reciprocal. If recipThreshold is 1, then numbers that would be written in negative-exponent scientific are written in terms of their reciprocal.
 * If recipThreshold is 2, then the threshold for writing in terms of its reciprocal is the negative exponent point where the digits switch to using undefinedChar, or the point where a second exponent layer shows up, whichever is less small.
 * If recipThreshold is 3, the threshold is the second exponent layer. Any other recipThreshold value acts as 0. Default is 2.
 * @param recipString ( [string, string] ) When a number is written in terms of its reciprocal, recipString[0] goes before it, recipString[1] goes after. Default is ["/", ""].
 */
export declare class OmegaMetaZeroNotation extends Notation {
    private _symbols;
    private _towerHeight;
    private _towerChars;
    private _visibleTowerMax;
    private _toweriterationChars;
    private _symbolAfter;
    private _parentheses;
    private _symbolShown;
    private _brackets;
    firstBrackets: [string, string, string, string, string, string][];
    lastBrackets: [string, string, string, string, string, string][];
    reverseDigits: boolean;
    private _maxVisibleDigits;
    expChars: [string, string, string, string, string, string];
    expAfter: boolean;
    private _maxVisibleDigitsInExp;
    exponentOffset: boolean;
    private _bracketsInExp;
    firstBracketsInExp: [string, string, string, string, string, string][];
    lastBracketsInExp: [string, string, string, string, string, string][];
    expInnerNotation: Notation | null;
    uncertainChar: string;
    uncertainThreshold: Decimal;
    private _maxVisibleLayers;
    layerChars: [string, string, string, string, string, string];
    layerAfter: boolean;
    private _maxVisibleLayersPost;
    layerOffset: boolean;
    layerInnerNotation: Notation | null;
    layerUncertainChar: string;
    layerUncertainThreshold: Decimal;
    private _decimalPlaces;
    decimalPoint: [string, string];
    private _decimalBrackets;
    showDecimalZeroes: number;
    private _negExpThreshold;
    negExpChars: null | [string, string, string, string, string, string];
    negExpAfter: boolean;
    recipThreshold: number;
    recipString: [string, string];
    constructor(symbols?: string[][], towerHeight?: DecimalSource | DecimalSource[], towerChars?: ([string, string] | boolean)[], visibleTowerMax?: number | number[], toweriterationChars?: [string, string, boolean, Notation][], symbolAfter?: boolean | boolean[], parentheses?: [string, string, string, string, string, string][], symbolShown?: ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean) | ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean)[], brackets?: [string, string, string, string, string, string][], firstBrackets?: [string, string, string, string, string, string][], lastBrackets?: [string, string, string, string, string, string][], reverseDigits?: boolean, maxVisibleDigits?: number, expChars?: [string, string, string, string, string, string], expAfter?: boolean, maxVisibleDigitsInExp?: number, exponentOffset?: boolean, bracketsInExp?: [string, string, string, string, string, string][], firstBracketsInExp?: [string, string, string, string, string, string][], lastBracketsInExp?: [string, string, string, string, string, string][], expInnerNotation?: Notation | null, uncertainChar?: string, uncertainThreshold?: DecimalSource, maxVisibleLayers?: number, layerChars?: [string, string, string, string, string, string], layerAfter?: boolean, maxVisibleLayersPost?: number, layerOffset?: boolean, layerInnerNotation?: Notation | null, layerUncertainChar?: string, layerUncertainThreshold?: DecimalSource, decimalPlaces?: number, decimalPoint?: [string, string], decimalBrackets?: [string, string, string, string, string, string][], showDecimalZeroes?: number, negExpThreshold?: number, negExpChars?: null | [string, string, string, string, string, string], negExpAfter?: boolean, recipThreshold?: number, recipString?: [string, string]);
    name: string;
    private formatSingleDigit;
    formatDecimal(value: Decimal): string;
    private setSymbolsAndOthers;
    get symbols(): string[][];
    set symbols(symbols: string[][]);
    get towerHeight(): DecimalSource | DecimalSource[];
    set towerHeight(towerHeight: DecimalSource | DecimalSource[]);
    get towerChars(): ([string, string] | boolean)[];
    set towerChars(towerChars: ([string, string] | boolean)[]);
    get visibleTowerMax(): number | number[];
    set visibleTowerMax(visibleTowerMax: number | number[]);
    get towerIterationChars(): [string, string, boolean, Notation][];
    set towerIterationChars(towerIterationChars: [string, string, boolean, Notation][]);
    get symbolAfter(): boolean | boolean[];
    set symbolAfter(symbolAfter: boolean | boolean[]);
    get parentheses(): [string, string, string, string, string, string][];
    set parentheses(parentheses: [string, string, string, string, string, string][]);
    get symbolShown(): ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean) | ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean)[];
    set symbolShown(symbolShown: ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean) | ((value: Decimal, index: number, symbolValues: Decimal[], digitIndex: number, decimalPlaceAmount: number, digitValues: Decimal[]) => boolean)[]);
    get brackets(): [string, string, string, string, string, string][];
    set brackets(brackets: [string, string, string, string, string, string][]);
    get bracketsInExp(): [string, string, string, string, string, string][];
    set bracketsInExp(brackets: [string, string, string, string, string, string][]);
    get maxVisibleDigits(): number;
    set maxVisibleDigits(maxVisibleDigits: number);
    get maxVisibleDigitsInExp(): number;
    set maxVisibleDigitsInExp(maxVisibleDigits: number);
    get maxVisibleLayers(): number;
    set maxVisibleLayers(maxVisibleLayers: number);
    get maxVisibleLayersPost(): number;
    set maxVisibleLayersPost(maxVisibleLayers: number);
    get decimalPlaces(): number;
    set decimalPlaces(decimalPlaces: number);
    get decimalBrackets(): [string, string, string, string, string, string][];
    set decimalBrackets(decimalBrackets: [string, string, string, string, string, string][]);
    get negExpThreshold(): number;
    set negExpThreshold(negExpThreshold: number);
}
