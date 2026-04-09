const { capitalize, calculateAverage, slugify, clamp, sortStudents, parsePrice, groupBy } = require('../src/utils');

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

    describe('sortStudents', () => {
        const students = [
            { name: 'Alice', grade: 15, age: 22 },
            { name: 'Bob', grade: 12, age: 25 },
            { name: 'Charlie', grade: 18, age: 20 }
        ];

        test('1. should sort students by grade ascending', () => {
            const sorted = sortStudents(students, 'grade', 'asc');
            expect(sorted[0].name).toBe('Bob'); // 12
            expect(sorted[1].name).toBe('Alice'); // 15
            expect(sorted[2].name).toBe('Charlie'); // 18
        });

        test('2. should sort students by grade descending', () => {
            const sorted = sortStudents(students, 'grade', 'desc');
            expect(sorted[0].name).toBe('Charlie'); // 18
            expect(sorted[2].name).toBe('Bob'); // 12
        });

        test('3. should sort students by name ascending', () => {
            const sorted = sortStudents(students, 'name', 'asc');
            expect(sorted[0].name).toBe('Alice');
            expect(sorted[2].name).toBe('Charlie');
        });

        test('4. should sort students by age ascending', () => {
            const sorted = sortStudents(students, 'age', 'asc');
            expect(sorted[0].name).toBe('Charlie'); // 20
            expect(sorted[2].name).toBe('Bob'); // 25
        });

        test('5. should return empty array for null input', () => {
            expect(sortStudents(null, 'grade')).toEqual([]);
        });

        test('6. should return empty array for empty input', () => {
            expect(sortStudents([], 'grade')).toEqual([]);
        });

        test('7. should not modify the original array', () => {
            const sorted = sortStudents(students, 'grade', 'desc');
            // Vérifie que c'est une copie en mémoire, pas le même tableau
            expect(sorted).not.toBe(students); 
        });

        test('8. should default to ascending order', () => {
            const sorted = sortStudents(students, 'grade');
            expect(sorted[0].name).toBe('Bob'); // 12 (ascendant par défaut)
        });
    });

    // --- BONUS A5 ---
    describe('parsePrice', () => {
        test('should parse standard decimal numbers', () => {
            expect(parsePrice("12.99")).toBe(12.99);
            expect(parsePrice(12.99)).toBe(12.99);
        });
        test('should handle commas instead of dots', () => {
            expect(parsePrice("12,99")).toBe(12.99);
        });
        test('should ignore currency symbols and spaces', () => {
            expect(parsePrice("12.99 €")).toBe(12.99);
            expect(parsePrice("€12.99")).toBe(12.99);
        });
        test('should return 0 for "gratuit"', () => {
            expect(parsePrice("gratuit")).toBe(0);
            expect(parsePrice(" GRATUIT ")).toBe(0); // Test robuste
        });
        test('should return null for invalid, negative, or null inputs', () => {
            expect(parsePrice("abc")).toBeNull();
            expect(parsePrice("-5.00")).toBeNull();
            expect(parsePrice(null)).toBeNull();
        });
    });

    // --- BONUS A6 ---
    describe('groupBy', () => {
        const data = [
            { role: 'admin', name: 'Alice' },
            { role: 'user', name: 'Bob' },
            { role: 'admin', name: 'Charlie' }
        ];

        test('should group items by a given key', () => {
            const expected = {
                admin: [
                    { role: 'admin', name: 'Alice' }, 
                    { role: 'admin', name: 'Charlie' }
                ],
                user: [
                    { role: 'user', name: 'Bob' }
                ]
            };
            expect(groupBy(data, 'role')).toEqual(expected);
        });

        test('should handle empty arrays', () => {
            expect(groupBy([], 'role')).toEqual({});
        });

        test('should handle null input', () => {
            expect(groupBy(null, 'role')).toEqual({});
        });
    });
});