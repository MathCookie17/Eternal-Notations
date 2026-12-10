import Decimal from "break_eternity.js";
import type { DecimalSource } from "break_eternity.js";
import { Notation } from "../baseline/notation.js";
/**
 * Takes any strictly increasing Decimal => Decimal function (preferrably one whose outputs are larger than its inputs) and uses Decimal.increasingInverse to create a Logarithm-style notation using it.
 * For example, if the function is (v => v.pow(6)), then 729 would be written as f(3).
 * @param func ( (value : Decimal) => Decimal ! ) The function that this notation uses. This function must be strictly increasing, and unless maxnum is false, it should return an output larger than its input, at least for numbers above the maxnum.
 * @param inverseAlready ( boolean ) If this parameter is false, then "func" is the function to take the inverse of. If this parameter is true, then "func" is already the inverse function.
 * For example, if you want the function to be (v => Decimal.tetrate(2, v)) (which would make this notation equivalent to base-2 super logarithm), then if inverseAlready is true,
 * you'd enter (v => Decimal.slog(v, 2)) as func instead. Decimal.increasingInverse can be slow, so doing this is mostly useful for speed purposes.
 * @param layerFunction ( (value : Decimal) => Decimal ) For numbers too large to just repeatedly apply func, layerFunction is used to determine how many extra "layers" to add on.
 * The default value of layerFunction is value => Decimal.tetrate(10, value.toNumber(), 1, true), i.e. each layer increases the tetra-exponent by 1, i.e. each layer is a power tower layer.
 * @param layerInverseAlready ( boolean ) Same as inverseAlready, but for layerFunction instead.
 * @param layerMimics ( boolean ) If this parameter is false, then layers and iterations are treated as separate. If this parameter is true, then layers act as if they're additional iterations.
 * You should probably only make this parameter true if your layerFunction is approximating what repeatedly applying func would do to large numbers.
 * @param iterationChars ( [[string, string], [string, string], [string, string]] ) An array of three pairs of strings that are used as the characters to indicate iterations of the function. In each pair, the first entry goes before the number, the second entry goes after the number. iterationChars[0] takes the place of the f() in "f(25)", iterationChars[1] takes the place of the first f() in "f(f(654))" (iterationChars[0] is for the innermost iteration, iterationChars[1] is for the outer ones), and iterationChars[2] takes the place of the (f^) in (f^10)4. Default is [["f(", ")"], ["f(", ")"], ["(f^", ")"]].
 * @param negIterationChars ( [[string, string], [string, string], [string, string]] | null ) An equivalent of iterationChars used for negative iterations. Default is [["f^-1(", ")"], ["f^-1(", ")"], ["(f^-", ")"]]. If this is set to null instead of a pair of strings, negative iterations just show negative iterations of iterationChars[2], such as (f^-2).
 * @param layerChars ( [[string, string], [string, string], [string, string]] ) Same as iterationChars, but for layers instead of iterations. Since each layer is equivalent to an exponent level by default, the default is [["e", ""], ["e", ""], ["(e^", ")"]]. This parameter is unused if layerMimics is true.
 * @param minIterations ( Decimal ) The minimum amount of iterations of the function. Default is 1.
 * @param maxnum ( Decimal | null ) If this parameter is a Decimal, then whenever the number within the function would exceed this value, another iteration of the function is taken to bring it back below this value. If this value is null, then there is no maximum, so the amount of iterations does not change. Default is 1e12.
 * @param layer_maxnum ( Decimal ) Whenever the number, before applying any function iterations, is above this value, the amount of layers is increased to bring it back below this value. Default is (e^6)12.
 * @param rangeMinimum ( Decimal ) The minimum value that is allowed to be put into the function. If the value given would result in a function argument below this value, the function cannot be applied, and so the amount of iterations is reduced. Default is 0, which doesn't really do anything because notations already handle negatives separately... except if this value is below 0, negatives above this value are handled directly by the function instead of using negativeSign.
 * @param rangeMaximum ( Decimal ) The maximum value that is allowed to be put into the function. This value must be greater than maxnum, so this parameter doesn't really do anything for the notation, but depending on what function you're using, it may be useful in ensuring Decimal.increasingInverse doesn't try testing invalid values.
 * @param max_iterations_in_a_row ( number ) If there are more iterations than this, the f()'s are made into an f^n expression. Default is 5.
 * @param max_layers_in_a_row ( number ) If there are more layers than this, the e's are made into an e^n expression. Default is 3. This parameter is unused if layerMimics is true.
 * @param superexpAfter ( [boolean, boolean, boolean] ) If superexpAfter[0] is true, the f^n expression from iterationChars comes after the number instead of before. superexpAfter[1] is for negExpChars, superexpAfter[2] is for layerChars. Default is [false, false, false].
 * @param rounding ( DecimalSource | ((value : Decimal) => Decimal) ) The number within the function is rounded to the nearest multiple of this value. If this parameter is a function, then the value is plugged into the function, and whatever the function returns is used as the value to round to the nearest multiple of. The rounding is not performed at all if rounding is 0. Default is 0.
 * @param iterationEngineerings ( Decimal | Decimal[] ) Either a DecimalSource or an array of DecimalSources; default is 1. This parameter controls the allowed amounts of iterations: if it's three then the amount of iterations will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings is [5, 2], then the permitted amounts of iterations are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * @param layerEngineerings ( Decimal | Decimal[] ) Same as iterationEngineerings, but for layers instead of iterations. Default is 1.
 * @param innerNotation ( Notation ) The notation that the number within the function is itself notated with. DefaultNotation is the default.
 * @param iterationInnerNotation ( Notation | null ) The notation that the number in an (f^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. Is the same as innerNotation by default.
 * @param layerInnerNotation ( Notation | null ) The notation that the number in an (e^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. Is the same as iterationInnerNotation by default. This parameter is unused if layerMimics is true.
 * @param recipString ( [string, string] ) When a number is written in terms of its reciprocal (which happens if it's below 1 and it violates rangeMinimum's lower bound but its reciprocal does not), recipString[0] goes before that reciprocal, recipString[1] goes afterwards. Default is ["1 / ", ""].
 */
export declare class IncreasingFunctionNotation extends Notation {
    func: (value: Decimal) => Decimal;
    inverseAlready: boolean;
    layerFunction: (value: Decimal) => Decimal;
    layerInverseAlready: boolean;
    layerMimics: boolean;
    iterationChars: [[string, string], [string, string], [string, string]];
    negIterationChars: null | [[string, string], [string, string], [string, string]];
    layerChars: [[string, string], [string, string], [string, string]];
    private _minIterations;
    maxnum: Decimal | null;
    layer_maxnum: Decimal;
    private _rangeMinimum;
    private _rangeMaximum;
    max_iterations_in_a_row: number;
    max_layers_in_a_row: number;
    superexpAfter: [boolean, boolean, boolean];
    rounding: DecimalSource | ((value: Decimal) => Decimal);
    private _iterationEngineerings;
    private _layerEngineerings;
    innerNotation: Notation;
    iterationInnerNotation: Notation | null;
    layerInnerNotation: Notation | null;
    recipString: [string, string];
    constructor(func: (value: Decimal) => Decimal, inverseAlready?: boolean, layerFunction?: (value: Decimal) => Decimal, layerInverseAlready?: boolean, layerMimics?: boolean, iterationChars?: [[string, string], [string, string], [string, string]], negIterationChars?: null | [[string, string], [string, string], [string, string]], layerChars?: [[string, string], [string, string], [string, string]], minIterations?: DecimalSource, maxnum?: DecimalSource | null, layer_maxnum?: DecimalSource, rangeMinimum?: DecimalSource, rangeMaximum?: DecimalSource, max_iterations_in_a_row?: number, max_layers_in_a_row?: number, superexpAfter?: [boolean, boolean, boolean], rounding?: DecimalSource | ((value: Decimal) => Decimal), iterationEngineerings?: DecimalSource | DecimalSource[], layerEngineerings?: DecimalSource | DecimalSource[], innerNotation?: Notation, iterationInnerNotation?: Notation | null, layerInnerNotation?: Notation | null, recipString?: [string, string]);
    name: string;
    format(value: DecimalSource): string;
    formatDecimal(value: Decimal): string;
    get minIterations(): DecimalSource;
    set minIterations(minIterations: DecimalSource);
    private setRange;
    get rangeMinimum(): DecimalSource;
    set rangeMinimum(minimum: DecimalSource);
    get rangeMaximum(): DecimalSource;
    set rangeMaximum(maximum: DecimalSource);
    get iterationEngineerings(): DecimalSource | DecimalSource[];
    set iterationEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get layerEngineerings(): DecimalSource | DecimalSource[];
    set layerEngineerings(engineerings: DecimalSource | DecimalSource[]);
}
/**
 * Takes an increasing function that takes multiple Decimals as input and returns a Decimal, and uses Decimal.increasingInverse to create a Scientific-style notation using it.
 * The last argument is considered the highest priority argument to increment, like how the exponent is higher-priority than the mantissa in regular scientific notation.
 * @param func ( (...values : Decimal[]) => Decimal ! ) The function that is being used. It can have any amount of Decimal arguments, but it must return a Decimal (and it must have a fixed amount of arguments - the arguments can't themselves be an array of Decimals)
 *
 * NOTE: Due to how important this function is in determining the rest of the parameters, once an instance of IncreasingFunctionScientificNotation has been constructed,
 * you cannot change its func to a function with a different amount of arguments than the func it had before. Create a new IncreasingFunctionScientificNotation instance if you want to use a function with a different number of arguments.
 *
 * @param limits ( Decimal[] ! ) limits[0] is the minimum value that the first argument is allowed to have; anything less, and the second argument is decreased to bring the first argument back over that limit. Likewise, limits[1] is the minimum for the second argument, limits[2] is the minimum for the third argument, and so on.
 * The last argument does not have a limit. If this array has less values than (amount of arguments - 1), then all unfilled values will be set equal to the last value that was given.
 * @param limitsAreMaximums ( boolean ) If this parameter is true, the limits are maximums instead of minimums. Default is false.
 * @param engineerings ( Decimal | Decimal[][] ) Either a DecimalSource or an array of arrays of DecimalSources; default is 1. This parameter controls the allowed values for each argument: for example, if engineerings[0] is [3], then the second argument will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings[1] is [5, 2], then the permitted values for the third argument are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * The first argument does not have an engineerings array. If engineerings is a single value, then every argument is given that single value as its engineerings entry. If engineerings is an array with less arguments than (amount of arguments - 1), then all unfilled entries will be set equal to the last entry that was given.
 * @param rounding ( DecimalSource | ((value : Decimal) => Decimal) ) The first argument is rounded to the nearest multiple of this value. If this parameter is a function, then the first argument is plugged into the function, and whatever the function returns is used as the value to round to the nearest multiple of. The rounding is not performed at all if rounding is 0. Default is 0.
 * NOTE: Unlike the rounding parameter in other scientific notations functions, this one does not detect "overflow", so rounding may cause the first argument to go under or over its limit.
 * @param rangeLimits ( [Decimal, Decimal][] ) For the purposes of ensuring Decimal.increasingInverse functions properly, these parameters set limits on the domain of the function.
 * For each entry, rangeLimits[a][0] is the minimum for an argument, rangeLimits[a][1] is the maximum for an argument.
 * These parameters do nothing for the actual result, they only ensure valid behavior.
 * @param revertValues ( (Decimal | boolean)[] ) If an argument would end up with a non-finite value (such as if increasingInverse returned NaN), that argument's revertValue entry determines what it becomes instead.
 * If the revertValues entry is 'true', then that argument reverts to its limit. If the revertValues entry is a Decimal, then that argument becomes that value. If the revertValues entry is 'false', the non-finite value remains.
 * @param argumentOrder ( number[] ) This array should contain the numbers from 0 to (amount of arguments - 1), and it decides what order they're added to the notation's output:
 * for example, if argumentOrder is [0, 2, 1, 3], then the first argument is added first, then the third, then the second, and finally the fourth. This does not change their priority numerically, only their positions in the notation's output.
 * If the array given does not contain some arguments, those arguments are added at the end. Default is the empty array, which becomes the default of [0, 1, 2, 3, etc.].
 * @param argumentChars ( [string, string, string, string, string, string][] ) When one of the arguments is added to the notation's output, argumentChars[n][0] is placed before the entire expression thus far before the argument is added, argumentChars[n][1] is placed after the entire expression thus far before the argument is added,
 * argumentChars[n][2] is placed around the argument itself and [n][3] is placed after the argument itself, and [n][4] and [n][5] are placed before and after the entire expression after the argument is added.
 * If this parameter is given less entries than (amount of arguments), the remaining entries are filled in with [["", "", "", ", ", "", ""]], except for the entry corresponding to the argument that's last in argumentOrder, which gets [["", "", "", "", "", ""]].
 * @param argumentToLeft ( boolean[] ) If an argument's corresponding entry in this array is true, that argument is outputted to the left of the expression thus far instead of the right. Default is an array consisting entirely of false, and if this parameter is given less entries than (amount of arguments), the remaining ones default to false.
 * @param argumentShown ( (value : Decimal, index : number, allArguments : Decimal[]) => boolean ) If an argument's value would return false when run through this function (similar to Array.map()'s callback function, the second argument is the index of that parameter in the array of parameters, the third argument is the entire array of parameters), that argument is not shown in the notation's output. Default is (value) => true, meaning it does nothing by default.
 * @param innerNotations ( Notation | Notation[] ) Either a Notation or an array of Notations. If this is a single Notation, then every argument is itself written in that notation. If this is an array, then each argument is itself written in its corresponding innerNotations entry. If the array has less entries than (amount of arguments), the remaining entries are written in DefaultNotation.
 * @param iteration_maxnum ( Decimal ) If the value exceeds this number, then before running it through func, iterations of iterationFunc are applied to bring it back below this value. Default is (e^5)12.
 * @param iterationFunction ( (value : Decimal) => Decimal ) The function that's applied to numbers over iteration_maxnum to bring them back under iteration_maxnum. Default is value => Decimal.pow(10, value).
 * @param iterationInverseAlready ( boolean ) If this parameter is false, then "iterationFunction" is the function to take the inverse of. If this parameter is true, then "iterationFunction" is already the inverse function.
 * For example, if you want iterationFunction to be (v => Decimal.tetrate(2, v)), then if inverseAlready is true,
 * you'd enter (v => Decimal.slog(v, 2)) as iterationFunction instead. Decimal.increasingInverse can be slow, so doing this is mostly useful for speed purposes.
 * @param layer_maxnum ( Decimal ) Whenever the number, before applying any function iterations, is above this value, the amount of layers is increased to bring it back below this value. Default is (e^5)12.
 * @param layerFunction ( (value : Decimal) => Decimal ) For numbers too large to just repeatedly apply iterationFunction, layerFunction is used to determine how many extra "layers" to add on.
 * The default value of layerFunction is value => Decimal.tetrate(10, value.toNumber(), 1, true), i.e. each layer increases the tetra-exponent by 1, i.e. each layer is a power tower layer.
 * @param layerInverseAlready ( boolean ) Same as iterationInverseAlready, but for layerFunction instead.
 * @param layerMimics ( boolean ) If this parameter is false, then layers and iterations are treated as separate. If this parameter is true, then layers act as if they're additional iterations.
 * You should probably only make this parameter true if your layerFunction is approximating what repeatedly applying iterationFunction would do to large numbers.
 * @param iterationChars ( [[string, string], [string, string], [string, string]] ) An array of three pairs of strings that are used as the characters to indicate iterations of iterationFunction. In each pair, the first entry goes before the number, the second entry goes after the number. iterationChars[0] takes the place of the f() in "f(25)", iterationChars[1] takes the place of the first f() in "f(f(654))" (iterationChars[0] is for the innermost iteration, iterationChars[1] is for the outer ones), and iterationChars[2] takes the place of the (f^) in (f^10)4. Default is [["f(", ")"], ["f(", ")"], ["(f^", ")"]].
 * @param layerChars ( [[string, string], [string, string], [string, string]] ) Same as iterationChars, but for layers instead of iterations. Since each layer is equivalent to an exponent level by default, the default is [["e", ""], ["e", ""], ["(e^", ")"]]. This parameter is unused if layerMimics is true.
 * @param max_iterations_in_a_row ( number ) If there are more iterations than this, the f()'s are made into an f^n expression. Default is 5.
 * @param max_layers_in_a_row ( number ) If there are more layers than this, the e's are made into an e^n expression. Default is 3. This parameter is unused if layerMimics is true.
 * @param superexpAfter ( [boolean, boolean] ) If superexpAfter[0] is true, the f^n expression from iterationChars comes after the number instead of before. superexpAfter[1] is for layerChars. Default is [false, false].
 * @param iterationEngineerings ( Decimal | Decimal[] ) Either a DecimalSource or an array of DecimalSources; default is 1. This parameter controls the allowed amounts of iterations: if it's three then the amount of iterations will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings is [5, 2], then the permitted amounts of iterations are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * @param layerEngineerings ( Decimal | Decimal[] ) Same as iterationEngineerings, but for layers instead of iterations. Default is 1.
 * @param iterationInnerNotation ( Notation ) The notation that the number in an (f^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. DefaultNotation is the default.
 * @param layerInnerNotation ( Notation ) The notation that the number in an (e^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. Is the same as iterationInnerNotation by default. This parameter is unused if layerMimics is true.
 * @param minValue ( Decimal ) The minimum value that is allowed to be run through func. Values below this are just written in innerNotations[0] directly, unless they are reciprocals of numbers that are not below minValue. Default is 0.
 * @param recipString ( [string, string] ) When a number is written in terms of its reciprocal (which happens if it's below 1 and it's below minValue but its reciprocal is not), recipString[0] goes before that reciprocal, recipString[1] goes afterwards. Default is ["1 / ", ""].
 */
export declare class IncreasingFunctionScientificNotation extends Notation {
    private _func;
    private _limits;
    limitsAreMaximums: boolean;
    private _engineerings;
    rounding: DecimalSource | ((value: Decimal) => Decimal);
    private _rangeLimits;
    private _revertValues;
    private _argumentOrder;
    private _argumentChars;
    private _argumentToLeft;
    argumentShown: (value: Decimal, index: number, allArguments: Decimal[]) => boolean;
    private _innerNotations;
    private argamount;
    iteration_maxnum: Decimal;
    iterationFunction: (value: Decimal) => Decimal;
    iterationInverseAlready: boolean;
    layer_maxnum: Decimal;
    layerFunction: (value: Decimal) => Decimal;
    layerInverseAlready: boolean;
    layerMimics: boolean;
    iterationChars: [[string, string], [string, string], [string, string]];
    layerChars: [[string, string], [string, string], [string, string]];
    max_iterations_in_a_row: number;
    max_layers_in_a_row: number;
    superexpAfter: [boolean, boolean];
    private _iterationEngineerings;
    private _layerEngineerings;
    iterationInnerNotation: Notation | null;
    layerInnerNotation: Notation | null;
    minValue: Decimal;
    recipString: [string, string];
    constructor(func: (...values: Decimal[]) => Decimal, limits: DecimalSource[], limitsAreMaximums?: boolean, engineerings?: DecimalSource | DecimalSource[][], rounding?: DecimalSource | ((value: Decimal) => Decimal), rangeLimits?: [DecimalSource, DecimalSource][], revertValues?: (DecimalSource | boolean)[], argumentOrder?: number[], argumentChars?: [string, string, string, string, string, string][], argumentToLeft?: boolean[], argumentShown?: (value: Decimal, index: number, allArguments: Decimal[]) => boolean, innerNotations?: (Notation | null) | (Notation | null)[], iteration_maxnum?: DecimalSource, iterationFunction?: (value: Decimal) => Decimal, iterationInverseAlready?: boolean, layer_maxnum?: DecimalSource, layerFunction?: (value: Decimal) => Decimal, layerInverseAlready?: boolean, layerMimics?: boolean, iterationChars?: [[string, string], [string, string], [string, string]], layerChars?: [[string, string], [string, string], [string, string]], max_iterations_in_a_row?: number, max_layers_in_a_row?: number, superexpAfter?: [boolean, boolean], iterationEngineerings?: DecimalSource | DecimalSource[], layerEngineerings?: DecimalSource | DecimalSource[], iterationInnerNotation?: Notation | null, layerInnerNotation?: Notation | null, minValue?: DecimalSource, recipString?: [string, string]);
    name: string;
    format(value: DecimalSource): string;
    formatDecimal(value: Decimal): string;
    get func(): (...values: Decimal[]) => Decimal;
    set func(func: (...values: Decimal[]) => Decimal);
    get limits(): DecimalSource[];
    set limits(limits: DecimalSource[]);
    get engineerings(): DecimalSource | DecimalSource[][];
    set engineerings(input: DecimalSource | DecimalSource[][]);
    get rangeLimits(): [DecimalSource, DecimalSource][];
    set rangeLimits(rangeLimits: [DecimalSource, DecimalSource][]);
    get revertValues(): (DecimalSource | boolean)[];
    set revertValues(revertValues: (DecimalSource | boolean)[]);
    get argumentChars(): [string, string, string, string, string, string][];
    set argumentChars(argumentChars: [string, string, string, string, string, string][]);
    get argumentOrder(): number[];
    set argumentOrder(argumentOrder: number[]);
    get argumentToLeft(): boolean[];
    set argumentToLeft(argumentToLeft: boolean[]);
    get iterationEngineerings(): DecimalSource | DecimalSource[];
    set iterationEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get layerEngineerings(): DecimalSource | DecimalSource[];
    set layerEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get innerNotations(): (Notation | null) | (Notation | null)[];
    set innerNotations(innerNotations: (Notation | null) | (Notation | null)[]);
}
/**
 * Uses three increasing functions to create a Double Factorials-style notation: numbers are expressed as a series of terms, where each term is a whole number run through the first function, then
 * raised to some power (or whatever the second function does), and the terms are multiplied together (or whatever the third function does).
 * @param termFunc ( (value : Decimal) => Decimal ! ) The function applied to integers to generate the terms.
 * @param powerFunc ( (term : Decimal, power : Decimal) => Decimal ) The function used in place of raising a term to a power. Default is (term, power) => Decimal.pow(term, power).
 * @param betweenFunc ( (leftover : Decimal, term : Decimal) => Decimal ) The function that combines each term. "leftover" is value from the rest of the terms thus far. Default is (leftover, term) => Decimal.mul(leftover, term).
 * @param termInverseAlready ( boolean ) If this parameter is false, termFunc is the increasing function, so Decimal.increasingInverse is used to figure out what the terms are based on the value given.
 * If this parameter is true, then termFunc is already the inverse function. Default is false.
 * @param powerInverseAlready ( boolean ) If this parameter is false, then powerFunc takes the current term and the power and returns their combination's value. If this parameter is true, then
 * powerFunc is the inverse function: it takes a value and the current term and finds the power that that term would need to be combined with to make that value. Default is false.
 * @param betweenInverseAlready ( boolean ) If this parameter is false, then betweenFunc takes the remaining number and the current term and returns the total value. If this parameter is true, then
 * betweenFunc is the inverse function: it takes the total value and the current term and finds the leftover value that that term would need to be combined with to make that value. Default is false.
 * @param maxTerms ( number ) If there would be too many terms, only the largest few are shown. This parameter controls the maximum amount of terms shown. Default is 8.
 * @param termChars ( [string, string] ) These two strings are placed around each term's number: termChars[0] goes before the term number, termChars[1] goes after. Default is ["f(", ")"].
 * @param powerChars ( [string, string, string] ) When the power is large enough to be shown (which, by default, is when it's above 1), powerChars[0] is placed before the power number, powerChars[1] is placed after, and powerChars[2] is placed on the opposite side of the term from the other two. Default is ["^", "", ""].
 * @param betweenChar ( string ) This string is placed between each term. Default is " * ".
 * @param powerBefore ( boolean ) If this parameter is false, a term's power is written after the term itself. If this parameter is true, the power is written before the term. Default is false.
 * @param reverseTerms ( boolean ) If this parameter is false, terms are written largest to smallest. If this parameter is true, terms are written smallest to largest. Default is false.
 * @param minTerm ( Decimal ) The smallest allowed term number. If the term number would go below this, a constant term (i.e. a term that's just a plain value without using termFunc or powerFunc) is added and the terms stop after that. Default is 1.
 * @param constantTermChars ( [string, string] ) Same as termChars, but for the constant term instead. Default is ["", ""].
 * @param edgeChars ( [string, string] ) edgeChars[0] is placed before the whole string of terms, edgeChars[1] is placed after. Default is ["", ""].
 * @param rangeLimits ( [[Decimal, Decimal], [Decimal, Decimal], [Decimal, Decimal]] ) For the purposes of ensuring Decimal.increasingInverse functions properly, these parameters set limits on the domain of the function.
 * For each entry, rangeLimits[a][0] is the minimum for an argument, rangeLimits[a][1] is the maximum for an argument. rangeLimits[0] is for termFunc, rangeLimits[1] is for powerFunc, rangeLimits[2] is for betweenFunc.
 * These parameters do nothing for the actual result, they only ensure valid behavior.
 * @param termEngineerings ( Decimal | Decimal[] ) Either a DecimalSource or an array of DecimalSources; default is 1. This parameter controls the allowed term numbers: if it's three then the term number will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings is [5, 2], then the permitted term numbers are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * @param powerEngineerings ( Decimal | Decimal[] ) Same as termEngineerings, but for the power numbers instead of the term numbers. Default is 1.
 * @param constantInnerNotation ( Notation ) The notation that the constant term is written in. DefaultNotation is the default.
 * @param termInnerNotation ( Notation | null ) The notation that the term numbers are written in. If this parameter is null, the term numbers are written in this notation yourself (if you're using this option, make sure small numbers reduce back to the constant term!). Is the same as constantInnerNotation by default.
 * @param powerInnerNotation ( Notation | null ) The notation that the power numbers are written in. If this parameter is null, the power numbers are written in this notation yourself (if you're using this option, make sure small numbers reduce back to the constant term!). Is the same as constantInnerNotation by default.
 * @param maxChars ( number ) If the result has reached this many characters after a term has been added, it stops there even if the amount of terms hasn't reached maxTerms yet. Default is Infinity, meaning maxChars doesn't apply by default.
 * @param showConstantTerm ( (value : Decimal) => boolean ) Even if the constant term is reached, it's only actually shown if plugging it into this function would return true. Default is value => true.
 * @param showTerms ( (term : Decimal, power : Decimal) => boolean ) A term is only shown if plugging the term and power into this function would return true. The term is still evaluated even if this function would return false, it's just not shown in the result. Default is (term, power) => true.
 * @param irrelevancyFunc ( (currentValue : Decimal, originalValue : Decimal) => boolean ) If, after a term is added to the result, calling this function (with the current remaining value as its first parameter, the original value before any terms were added (but after the iteration and layer functions are applied, if applicable) as its second) returns true, no more terms are added afterwards. Default is a function that always returns false.
 * @param maxPowersInARow ( number ) If a term's power is equal to or less than this parameter, then that term's power is not written out. Instead, that term is written multiple times in a row, with that amount of times being equal to its power. Default is 1.
 * @param betweenPowersChar ( string ) When multiple of the same term are written in a row, this string is placed between copies of the same term instead of betweenChar. Default is "".
 * @param termWrapperChars ( [string, string] ) When some amount of copies of the same term (that amount of copies may be 1) are written out instead of writing the power as a number, termWrapperChars[0] goes before the whole set of copies, termWrapperChars[1] goes after. Default is ["", ""].
 * @param iteration_maxnum ( Decimal ) If the value exceeds this number, then before running it through func, iterations of iterationFunc are applied to bring it back below this value. Default is (e^5)12.
 * @param iterationFunction ( (value : Decimal) => Decimal ! ) The function that's applied to numbers over iteration_maxnum to bring them back under iteration_maxnum. Default is value => Decimal.pow(10, value).
 * @param iterationInverseAlready ( boolean ) If this parameter is false, then "iterationFunction" is the function to take the inverse of. If this parameter is true, then "iterationFunction" is already the inverse function.
 * For example, if you want iterationFunction to be (v => Decimal.tetrate(2, v)), then if inverseAlready is true,
 * you'd enter (v => Decimal.slog(v, 2)) as iterationFunction instead. Decimal.increasingInverse can be slow, so doing this is mostly useful for speed purposes.
 * @param layer_maxnum ( Decimal ) Whenever the number, before applying any function iterations, is above this value, the amount of layers is increased to bring it back below this value. Default is (e^5)12.
 * @param layerFunction ( (value : Decimal) => Decimal ) For numbers too large to just repeatedly apply iterationFunction, layerFunction is used to determine how many extra "layers" to add on.
 * The default value of layerFunction is value => Decimal.tetrate(10, value.toNumber(), 1, true), i.e. each layer increases the tetra-exponent by 1, i.e. each layer is a power tower layer.
 * @param layerInverseAlready ( boolean ) Same as iterationInverseAlready, but for layerFunction instead.
 * @param layerMimics ( boolean ) If this parameter is false, then layers and iterations are treated as separate. If this parameter is true, then layers act as if they're additional iterations.
 * You should probably only make this parameter true if your layerFunction is approximating what repeatedly applying iterationFunction would do to large numbers.
 * @param iterationChars ( [[string, string], [string, string], [string, string]] ) An array of three pairs of strings that are used as the characters to indicate iterations of iterationFunction. In each pair, the first entry goes before the number, the second entry goes after the number. iterationChars[0] takes the place of the f() in "f(25)", iterationChars[1] takes the place of the first f() in "f(f(654))" (iterationChars[0] is for the innermost iteration, iterationChars[1] is for the outer ones), and iterationChars[2] takes the place of the (f^) in (f^10)4. Default is [["f(", ")"], ["f(", ")"], ["(f^", ")"]].
 * @param layerChars ( [[string, string], [string, string], [string, string]] ) Same as iterationChars, but for layers instead of iterations. Since each layer is equivalent to an exponent level by default, the default is [["e", ""], ["e", ""], ["(e^", ")"]]. This parameter is unused if layerMimics is true.
 * @param max_iterations_in_a_row ( number ) If there are more iterations than this, the f()'s are made into an f^n expression. Default is 5.
 * @param max_layers_in_a_row ( number ) If there are more layers than this, the e's are made into an e^n expression. Default is 3. This parameter is unused if layerMimics is true.
 * @param superexpAfter ( [boolean, boolean] ) If superexpAfter[0] is true, the f^n expression from iterationChars comes after the number instead of before. superexpAfter[1] is for layerChars. Default is [false, false].
 * @param iterationEngineerings ( Decimal | Decimal[] ) Either a DecimalSource or an array of DecimalSources; default is 1. This parameter controls the allowed amounts of iterations: if it's three then the amount of iterations will always be a multiple of 3. If this is an array, then multiples of those values are added from greatest to least to get the allowed values: for example, if engineerings is [5, 2], then the permitted amounts of iterations are 2, 4, 5, 7, 9, 10, 12, 14... and so on, i.e. multiples of 5 plus a multiple of 2 less than 5 (which may be 0).
 * @param layerEngineerings ( Decimal | Decimal[] ) Same as iterationEngineerings, but for layers instead of iterations. Default is 1.
 * @param iterationInnerNotation ( Notation | null ) The notation that the number in an (f^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. DefaultNotation is the default.
 * @param layerInnerNotation ( Notation | null ) The notation that the number in an (e^n) expression is itself notated with. If this parameter is null, then that number is written in this notation itself. Is the same as iterationInnerNotation by default. This parameter is unused if layerMimics is true.
 * @param minValue ( Decimal ) The minimum value that is allowed to be run through func. Values below this are just written in innerNotations[0] directly, unless they are reciprocals of numbers that are not below minValue. Default is 0.
 * @param recipString ( [string, string] ) When a number is written in terms of its reciprocal (which happens if it's below 1 and it's below minValue but its reciprocal is not), recipString[0] goes before that reciprocal, recipString[1] goes afterwards. Default is ["1 / ", ""].
 */
export declare class IncreasingFunctionProductNotation extends Notation {
    termFunc: (value: Decimal) => Decimal;
    powerFunc: (term: Decimal, power: Decimal) => Decimal;
    betweenFunc: (leftover: Decimal, term: Decimal) => Decimal;
    termInverseAlready: boolean;
    powerInverseAlready: boolean;
    betweenInverseAlready: boolean;
    private _maxTerms;
    termChars: [string, string];
    powerChars: [string, string, string];
    betweenChar: string;
    powerBefore: boolean;
    reverseTerms: boolean;
    minTerm: Decimal;
    constantTermChars: [string, string];
    edgeChars: [string, string];
    rangeLimits: [[Decimal, Decimal], [Decimal, Decimal], [Decimal, Decimal]];
    private _termEngineerings;
    private _powerEngineerings;
    constantInnerNotation: Notation;
    termInnerNotation: Notation | null;
    powerInnerNotation: Notation | null;
    maxChars: number;
    showConstantTerm: (value: Decimal) => boolean;
    showTerms: (term: Decimal, power: Decimal) => boolean;
    irrelevancyFunc: (currentValue: Decimal, originalValue: Decimal) => boolean;
    maxPowersInARow: number;
    betweenPowersChar: string;
    termWrapperChars: [string, string];
    iteration_maxnum: Decimal;
    iterationFunction: (value: Decimal) => Decimal;
    iterationInverseAlready: boolean;
    layer_maxnum: Decimal;
    layerFunction: (value: Decimal) => Decimal;
    layerInverseAlready: boolean;
    layerMimics: boolean;
    iterationChars: [[string, string], [string, string], [string, string]];
    layerChars: [[string, string], [string, string], [string, string]];
    max_iterations_in_a_row: number;
    max_layers_in_a_row: number;
    superexpAfter: [boolean, boolean];
    private _iterationEngineerings;
    private _layerEngineerings;
    iterationInnerNotation: Notation | null;
    layerInnerNotation: Notation | null;
    minValue: Decimal;
    recipString: [string, string];
    constructor(termFunc: (value: Decimal) => Decimal, powerFunc?: (term: Decimal, power: Decimal) => Decimal, betweenFunc?: (leftover: Decimal, term: Decimal) => Decimal, termInverseAlready?: boolean, powerInverseAlready?: boolean, betweenInverseAlready?: boolean, maxTerms?: number, termChars?: [string, string], powerChars?: [string, string, string], betweenChar?: string, powerBefore?: boolean, reverseTerms?: boolean, minTerm?: DecimalSource, constantTermChars?: [string, string], edgeChars?: [string, string], rangeLimits?: [[DecimalSource, DecimalSource], [DecimalSource, DecimalSource], [DecimalSource, DecimalSource]], termEngineerings?: DecimalSource | DecimalSource[], powerEngineerings?: DecimalSource | DecimalSource[], constantInnerNotation?: Notation, termInnerNotation?: Notation, powerInnerNotation?: Notation, maxChars?: number, showConstantTerm?: (value: Decimal) => boolean, showTerms?: (term: Decimal, power: Decimal) => boolean, irrelevancyFunc?: (currentValue: Decimal, originalValue: Decimal) => boolean, maxPowersInARow?: number, betweenPowersChar?: string, termWrapperChars?: [string, string], iteration_maxnum?: DecimalSource, iterationFunction?: (value: Decimal) => Decimal, iterationInverseAlready?: boolean, layer_maxnum?: DecimalSource, layerFunction?: (value: Decimal) => Decimal, layerInverseAlready?: boolean, layerMimics?: boolean, iterationChars?: [[string, string], [string, string], [string, string]], layerChars?: [[string, string], [string, string], [string, string]], max_iterations_in_a_row?: number, max_layers_in_a_row?: number, superexpAfter?: [boolean, boolean], iterationEngineerings?: DecimalSource | DecimalSource[], layerEngineerings?: DecimalSource | DecimalSource[], iterationInnerNotation?: Notation | null, layerInnerNotation?: Notation | null, minValue?: DecimalSource, recipString?: [string, string]);
    name: string;
    format(value: DecimalSource): string;
    formatDecimal(value: Decimal): string;
    get maxTerms(): number;
    set maxTerms(maxTerms: number);
    get termEngineerings(): DecimalSource | DecimalSource[];
    set termEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get powerEngineerings(): DecimalSource | DecimalSource[];
    set powerEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get iterationEngineerings(): DecimalSource | DecimalSource[];
    set iterationEngineerings(engineerings: DecimalSource | DecimalSource[]);
    get layerEngineerings(): DecimalSource | DecimalSource[];
    set layerEngineerings(engineerings: DecimalSource | DecimalSource[]);
}
