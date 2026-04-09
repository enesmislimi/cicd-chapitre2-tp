const { calculatePricing } = require('../src/pricing');

describe('Moteur de tarification - calculatePricing', () => {
    
    test('1. Livraison standard de jour (ex: 3km = 5€ de frais)', () => {
        // Nourriture: 20€, Distance: 3km, Heure: 14h
        const result = calculatePricing(20, 3, 14);
        expect(result.foodPrice).toBe(20);
        expect(result.deliveryFee).toBe(5); // 2€ base + (3 * 1€)
        expect(result.total).toBe(25);
    });

    test('2. Majoration de nuit (ex: 3km la nuit = 7.50€ de frais)', () => {
        // Nourriture: 20€, Distance: 3km, Heure: 23h (nuit)
        const result = calculatePricing(20, 3, 23);
        expect(result.foodPrice).toBe(20);
        expect(result.deliveryFee).toBe(7.5); // 5€ * 1.5
        expect(result.total).toBe(27.5);
    });

    test('3. Majoration de nuit tôt le matin (ex: 2h du matin)', () => {
        const result = calculatePricing(20, 3, 2);
        expect(result.deliveryFee).toBe(7.5);
    });

    test('4. Livraison gratuite si nourriture > 50€ (jour)', () => {
        // Nourriture: 55€, Distance: 10km (devrait coûter 12€ de frais), Heure: 14h
        const result = calculatePricing(55, 10, 14);
        expect(result.deliveryFee).toBe(0);
        expect(result.total).toBe(55);
    });

    test('5. Livraison gratuite si nourriture > 50€ (même la nuit)', () => {
        const result = calculatePricing(55, 10, 23);
        expect(result.deliveryFee).toBe(0);
        expect(result.total).toBe(55);
    });

    test('6. Erreur si la distance est négative', () => {
        expect(() => calculatePricing(20, -5, 14)).toThrow('Distance invalide');
    });

    test('7. Erreur si le prix de la nourriture est négatif', () => {
        expect(() => calculatePricing(-10, 5, 14)).toThrow('Prix invalide');
    });
});