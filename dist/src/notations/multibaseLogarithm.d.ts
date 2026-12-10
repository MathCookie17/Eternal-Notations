import Decimal from "break_eternity.js";
import type { DecimalSource } from "break_eternity.js";
import { Notation } from "../baseline/notation.js";
/**
 * Similar to LogarithmNotation, but each iteration takes multiple logarithms of different bases.
 * @param bases ( Decimal[] ! ) The list of bases for the logarithm iterations. For example, if bases is [10, 2], then each iteration performs .log(10).log(2) on the value.
 * @param iterations ( number ) The amount of logarithm iterations. This can be negative.
 * @param max_es_in_a_row ( number ) If the logarithm representation would have more E's at the beginning than this, those E's are made into an E^n expression. Default is 5.
 * @param expChars ( [[string, string], [string, string], [string, string]] ) An array of three pairs of strings that are used as the characters to indicate logarithm notation. In each pair, the first entry goes before the number, the second entry goes after the number. expChars[0] takes the place of the E in "E10", expChars[1] takes the place of the first E in "EE10" (expChars[0] is for the innermost logarithm, expChars[1] is for the outer ones), and expChars[2] takes the place of the (E^) in (E^10)4. Default is [["E", ""], ["E", ""], ["(E^", ")"]].
 * @param logChars ( [[string, string], [string, string], [string, string]] | null ) An equivalent of expChars used for a logarithm of negative iterations. Default is [["lg", ""], ["lg", ""], ["(lg^", ")"]]. If this is set to null instead of a pair of strings, negative iterations just show negative iterations of expChars[2], such as E^-1.
 * @param superexpAfter ( boolean ) This is false by default; if it's true, an (E^n) expression comes after the number instead of before.
 * @param expMults ( Decimal[] ) On each logarithm, the result is multiplied by the corresponding number in this array. If expMults has less entries than bases, the remaining entries are given an expMult of 1. Default is an empty array, which is equivalent to an array of 1s.
 * @param innerNotation ( Notation ) The notation that the numbers within the expression are themselves notated with. DefaultNotation is the default.
 * @param superexponentInnerNotation ( Notation ) The notation that the number in an (E^n) expression is itself notated with. Is the same as innerNotation by default.
 */
export declare class MultibaseLogarithmNotation extends Notation {
    private _bases;
    _iterations: number;
    max_es_in_a_row: number;
    expChars: [[string, string], [string, string], [string, string]];
    logChars: [[string, string], [string, string], [string, string]] | null;
    superexpAfter: boolean;
    private _expMults;
    innerNotation: Notation;
    superexponentInnerNotation: Notation;
    constructor(bases: DecimalSource[], iterations?: number, max_es_in_a_row?: number, expChars?: [[string, string], [string, string], [string, string]], logChars?: [[string, string], [string, string], [string, string]] | null, superexpAfter?: boolean, expMults?: DecimalSource[], innerNotation?: Notation, superexponentInnerNotation?: Notation);
    name: string;
    format(value: DecimalSource): string;
    formatDecimal(value: Decimal): string;
    private setBasesAndExpMults;
    get bases(): DecimalSource[];
    set bases(bases: DecimalSource[]);
    get expMults(): DecimalSource[];
    set expMults(expMults: DecimalSource[]);
    get iterations(): number;
    set iterations(iterations: number);
}
/**
 * Similar to MultiLogarithmNotation, but each iteration takes multiple logarithms of different bases.
 * @param bases ( Decimal[] ! ) The list of bases for the logarithm iterations. For example, if bases is [10, 2], then each iteration performs .log(10).log(2) on the value.
 * @param maxnum ( Decimal ) Only numbers below this value are allowed to show up on their own - anything higher and the amount of iterations increases. Default is 1e12.
 * @param max_es_in_a_row ( number ) If the logarithm representation would have more E's at the beginning than this, those E's are made into an E^n expression. Default is 5.
 * @param minIterations ( number ) The minimum amount of logarithm iterations. Default is 1.
 * @param engineerings ( Decimal | Decimal[] ) Either a DecimalSource or an array of DecimalSources; default is 1. This parameter controls the allowed iteration amounts: if it's three then the amount of iterations will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings is [5, 2], then the permitted iteration amounts are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * @param expChars ( [[string, string], [string, string], [string, string]] ) An array of three pairs of strings that are used as the characters to indicate logarithm notation. In each pair, the first entry goes before the number, the second entry goes after the number. expChars[0] takes the place of the E in "E10", expChars[1] takes the place of the first E in "EE10" (expChars[0] is for the innermost logarithm, expChars[1] is for the outer ones), and expChars[2] takes the place of the (E^) in (E^10)4. Default is [["E", ""], ["E", ""], ["(E^", ")"]].
 * @param logChars ( [[string, string], [string, string], [string, string]] | null ) An equivalent of expChars used for a logarithm of negative iterations. Default is [["lg", ""], ["lg", ""], ["(lg^", ")"]]. If this is set to null instead of a pair of strings, negative iterations just show negative iterations of expChars[2], such as E^-1.
 * @param superexpAfter ( boolean ) This is false by default; if it's true, an (E^n) expression comes after the number instead of before.
 * @param expMults ( Decimal[] ) On each logarithm, the result is multiplied by the corresponding number in this array. If expMults has less entries than bases, the remaining entries are given an expMult of 1. Default is an empty array, which is equivalent to an array of 1s.
 * @param innerNotation ( Notation ) The notation that the numbers within the expression are themselves notated with. DefaultNotation is the default.
 * @param superexponentInnerNotation ( Notation ) The notation that the number in an (E^n) expression is itself notated with. Is the same as innerNotation by default.
 */
export declare class MultibaseMultiLogarithmNotation extends Notation {
    private _bases;
    private _maxnum;
    max_es_in_a_row: number;
    _minIterations: number;
    private _engineerings;
    expChars: [[string, string], [string, string], [string, string]];
    logChars: [[string, string], [string, string], [string, string]] | null;
    superexpAfter: boolean;
    private _expMults;
    innerNotation: Notation;
    superexponentInnerNotation: Notation;
    constructor(bases: DecimalSource[], maxnum?: DecimalSource, max_es_in_a_row?: number, minIterations?: number, engineerings?: DecimalSource | DecimalSource[], expChars?: [[string, string], [string, string], [string, string]], logChars?: [[string, string], [string, string], [string, string]] | null, superexpAfter?: boolean, expMults?: DecimalSource[], innerNotation?: Notation, superexponentInnerNotation?: Notation);
    name: string;
    format(value: DecimalSource): string;
    formatDecimal(value: Decimal): string;
    get maxnum(): DecimalSource;
    set maxnum(maxnum: DecimalSource);
    get engineerings(): DecimalSource | DecimalSource[];
    set engineerings(engineerings: DecimalSource | DecimalSource[]);
    private setBasesAndExpMults;
    get bases(): DecimalSource[];
    set bases(bases: DecimalSource[]);
    get expMults(): DecimalSource[];
    set expMults(expMults: DecimalSource[]);
    get minIterations(): number;
    set minIterations(minIterations: number);
}
