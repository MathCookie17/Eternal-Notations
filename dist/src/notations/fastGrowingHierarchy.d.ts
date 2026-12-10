import Decimal from "break_eternity.js";
import type { DecimalSource } from "break_eternity.js";
import { Notation } from "../baseline/notation.js";
/**
 * A notation that abbreviates numbers using the Fast-Growing Hierarchy, a simple system of functions: f0(n) = n + 1, f1(n) is f0(f0(f0(f0...(n)))) with n f0's,
 * f2(n) is f1(f1(f1(f1...(n)))) with n f1's, and so on, with each function being a repeated version of the previous one.
 * The Fast-Growing Hierarchy functions have a similar growth rate to the hyperoperators: f1 multiplies, f2 is exponential, f3 is tetrational, f4 is pentational, and so on.
 * This notation only goes up to f3.
 * @param maximums ( Decimal[] ) If the number given is above maximums[0], another iteration of f0 is applied. Likewise, going above maximums[1] causes an iteration of f1 to be applied, going above maximums[2] causes an iteration of f2 to be applied, and so on.
 * Later functions are applied before earlier ones. Default is [1, 4, 32, ee41373247578.35493], which are the values that cause the argument to stay below 1 and the amount of iterations of each function to stay below 4.
 * If less than 4 entries are provided, the unfilled entries are set to Infinity, i.e. those later operators don't show up.
 * @param functionChars ( [string, string][] ) The strings used to show each application of each function. functionChars[n] corresponds to f[n]. For each entry, functionChars[n][0] goes before the argument,
 * functionChars[n][1] goes after. Default is [["f0(", ")"], ["f1(", ")"], ["f2(", ")"], ["f3(", ")"]]. If less than 4 entries are provided, the unfilled entries go back to their default values.
 * @param max_in_a_row ( number[] ) If the amount of iterations of f0 is above max_in_a_row[0], the f0's are concatenated into an (f0^n) expression. Likewise for the rest of the functions and their corresponding entries here.
 * Default is [4, 4, 4, 4]. If less than 4 entries are provided, the unfilled entries are set to the same value as the last filled one.
 * @param iterationChars ( [string, string, string][] ) The strings used when the amount of iterations is concatenated. In each entry, iterationChars[n][0] goes before the amount of iterations, iterationChars[n][1] goes after the amount of iterations,
 * and iterationChars[n][2] goes on the opposite side of the argument from the other two. Default is [["(f0^", ")", ""], ["(f1^", ")", ""], ["(f2^", ")", ""], ["(f3^", ")", ""]].
 * If less than 4 entries are provided, the unfilled entries go back to their default values.
 * @param iterationAfter ( boolean[] ) If iterationAfter[n] is true, then the amount of iterations of that function goes after the argument instead of before. Default is [false, false, false, false].
 * If less than 4 entries are provided, the unfilled entries are set to false.
 * @param edgeChars ( [string, string, boolean] ) If any of the functions are applied to the value at least once, then edgeChars[0] goes on the left end of the whole expression, edgeChars[1] goes on the right end.
 * If edgeChars[2] is true, then the other two edgeChars appear even if no other functions are visible. Default is ["", "", false].
 * @param argumentChars ( [string, string, boolean] ) If any of the functions are applied to the value at least once, then argumentChars[0] goes right before the argument, edgeChars[1] goes right after.
 * If argumentChars[2] is true, then the other two argumentChars appear even if no other functions are visible. Default is ["", "", false].
 * @param rounding ( DecimalSource | ((value : Decimal) => Decimal) ) The argument is rounded to the nearest multiple of this value. If this parameter is a function, then the argument is plugged into the function, and whatever the function returns is used as the value to round to the nearest multiple of. The rounding is not performed at all if rounding is 0. Default is 0.
 * @param delimiterPermutation ( number ) The order that the functions are shown in when multiple are present (they're always applied from greatest to least; this parameter is only a visual change). The default is 23, which corresponds to [f0, f1, f2, f3]. Each value from 0 to 23 represents a different ordering.
 * @param engineerings ( Decimal | Decimal[][] ) Either a DecimalSource or an array of arrays of DecimalSources; default is 1. This parameter controls the allowed amount of iterations for each function: for example, if engineerings[0] is [3], then the amount of f0 iterations will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings[1] is [5, 2], then the permitted amounts of f0 iterations are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * If engineerings is a single value, then every argument is given that single value as its engineerings entry. If less than 4 entries are provided, then all unfilled entries will be set equal to the last entry that was given.
 * @param innerNotation ( Notation ) The notation that the argument is itself written in. DefaultNotation is the default.
 * @param iterationInnerNotations ( Notation | Notation[] ) iterationInnerNotations[0] is the notation that the amount of iterations of f0 is written in, and likewise for the rest of the functions.
 * If only a single notation is provided, all 4 entries are set to that notation. If less than 4 entries are provided, the unfilled ones are set to be the same as the last given one. Is the same as innerNotation by default.
 * @param functionShown ( ((value : Decimal) => boolean)[] ) functionShown[0] controls when the f0 iterations are shown: the f0 iterations, whether concatenated or not, are only shown if functionShown[0](amount of f0 iterations) returns true.
 * Default is (value => value.gt(0)) for all five entries, i.e. the iterations are only shown if there's more than zero of them. If less than 4 entries are provided, the unfilled ones are set to be the same as the last given one.
 */
export declare class FastGrowingHierarchyNotation extends Notation {
    private _maximums;
    private _functionChars;
    private _max_in_a_row;
    private _iterationChars;
    private _iterationAfter;
    edgeChars: [string, string, boolean];
    argumentChars: [string, string, boolean];
    rounding: DecimalSource | ((value: Decimal) => Decimal);
    delimiterPermutation: number;
    private _engineerings;
    innerNotation: Notation;
    private _iterationInnerNotations;
    private _functionShown;
    constructor(maximums?: DecimalSource[], functionChars?: [string, string][], max_in_a_row?: number | number[], iterationChars?: [string, string, string][], iterationAfter?: boolean[], edgeChars?: [string, string, boolean], argumentChars?: [string, string, boolean], rounding?: DecimalSource | ((value: Decimal) => Decimal), delimiterPermutation?: number, engineerings?: DecimalSource | DecimalSource[][], innerNotation?: Notation, iterationInnerNotations?: Notation | Notation[], functionShown?: ((value: Decimal) => boolean)[]);
    name: string;
    formatDecimal(value: Decimal): string;
    private FGHEvaluate;
    get maximums(): DecimalSource[];
    set maximums(maximums: DecimalSource[]);
    get functionChars(): [string, string][];
    set functionChars(functionChars: [string, string][]);
    get max_in_a_row(): number | number[];
    set max_in_a_row(max_in_a_row: number | number[]);
    get iterationChars(): [string, string, string][];
    set iterationChars(iterationChars: [string, string, string][]);
    get iterationAfter(): boolean[];
    set iterationAfter(iterationAfter: boolean[]);
    get engineerings(): DecimalSource | DecimalSource[][];
    set engineerings(input: DecimalSource | DecimalSource[][]);
    get iterationInnerNotations(): Notation | Notation[];
    set iterationInnerNotations(iterationInnerNotations: Notation | Notation[]);
    get functionShown(): ((value: Decimal) => boolean)[];
    set functionShown(functionShown: ((value: Decimal) => boolean)[]);
}
