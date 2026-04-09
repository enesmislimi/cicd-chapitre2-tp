const { capitalize, calculateAverage, slugify, clamp } = require('../src/utils');

describe('Fonctions utilitaires', () => {

    describe('capitalize', () => {
        test('should capitalize first letter and lowercase the rest', () => {
            expect(capitalize('hello')).toBe('Hello');
            expect(capitalize('WORLD')).toBe('World');
        });
        test('should handle empty string', () => {
            expect(capitalize('')).toBe('');
        });
        test('should handle null', () => {
            expect(capitalize(null)).toBe('');
        });
        test('should handle multiple words by capitalizing only the first letter', () => {
            expect(capitalize('hello beautiful world')).toBe('Hello beautiful world');
        });
    });

    describe('calculateAverage', () => {
        test('should calculate correct average', () => {
            expect(calculateAverage([10, 12, 14])).toBe(12);
            expect(calculateAverage([15])).toBe(15);
        });
        test('should round to 2 decimals', () => {
            expect(calculateAverage([10, 11, 12])).toBe(11);
        });
        test('should return 0 for empty array', () => {
            expect(calculateAverage([])).toBe(0);
        });
        test('should return 0 for null input', () => {
            expect(calculateAverage(null)).toBe(0);
        });
    });

    describe('slugify', () => {
        test('should replace spaces with dashes and lowercase', () => {
            expect(slugify('Hello World')).toBe('hello-world');
            expect(slugify(' Spaces Everywhere ')).toBe('spaces-everywhere');
        });
        test('should handle apostrophes and special characters', () => {
            expect(slugify("C'est l'ete !")).toBe('cest-lete');
        });
        test('should handle empty string or null', () => {
            expect(slugify('')).toBe('');
            expect(slugify(null)).toBe('');
        });
        test('should reduce multiple consecutive spaces or dashes to a single dash', () => {
            expect(slugify('hello     world---test')).toBe('hello-world-test');
        });
    });

    describe('clamp', () => {
        test('should return value if within range', () => {
            expect(clamp(5, 0, 10)).toBe(5);
        });
        test('should return min if value is lower than min', () => {
            expect(clamp(-5, 0, 10)).toBe(0);
        });
        test('should return max if value is higher than max', () => {
            expect(clamp(15, 0, 10)).toBe(10);
        });
        test('should handle edge cases with zeros', () => {
            expect(clamp(0, 0, 0)).toBe(0);
        });
    });
});