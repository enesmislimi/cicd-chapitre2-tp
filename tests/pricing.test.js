const { calculateDeliveryFee } = require('../src/pricing');

describe('Fonction 1 : calculateDeliveryFee', () => {

    it('devrait retourner le prix de base pour une courte distance et un poids léger', () => {
        // 2 km, 1 kg -> 2.00€
        expect(calculateDeliveryFee(2, 1)).toBe(2.00);
    });

    it('devrait calculer le prix pour une distance moyenne (7 km, 3 kg)', () => {
        // 7 km -> base 2.00 + (4 * 0.50) = 4.00€
        expect(calculateDeliveryFee(7, 3)).toBe(4.00);
    });

    it('devrait ajouter le supplément poids (5 km, 8 kg)', () => {
        // 5 km -> base 2.00 + (2 * 0.50) = 3.00€
        // 8 kg -> supplément 1.50€ -> 4.50€
        expect(calculateDeliveryFee(5, 8)).toBe(4.50);
    });

    it('ne devrait pas facturer de supplément pour exactement 3 km', () => {
        // Exactement 3 km -> base uniquement
        expect(calculateDeliveryFee(3, 2)).toBe(2.00);
    });

    it('devrait accepter la commande à la limite exacte de 10 km', () => {
        // 10 km -> base 2.00 + (7 * 0.50) = 5.50€
        expect(calculateDeliveryFee(10, 2)).toBe(5.50);
    });

    it('ne devrait pas facturer de supplément poids pour exactement 5 kg', () => {
        // Exactement 5 kg -> pas de supplément
        // 4 km -> base 2.00 + (1 * 0.50) = 2.50€
        expect(calculateDeliveryFee(4, 5)).toBe(2.50);
    });

    it('devrait jeter une erreur pour une distance > 10 km (15 km)', () => {
        expect(() => calculateDeliveryFee(15, 2)).toThrow("Livraison refusée");
    });

    it('devrait jeter une erreur pour une distance négative', () => {
        expect(() => calculateDeliveryFee(-5, 2)).toThrow("ne peuvent pas être négatifs");
    });

    it('devrait jeter une erreur pour un poids négatif', () => {
        expect(() => calculateDeliveryFee(5, -2)).toThrow("ne peuvent pas être négatifs");
    });

    it('devrait accepter une distance de 0 km', () => {
        // Distance 0 = valide (par exemple livraison dans le même bâtiment)
        expect(calculateDeliveryFee(0, 1)).toBe(2.00);
    });

    it('devrait valider le calcul précis : 6 km, 2 kg = 3.50', () => {
        expect(calculateDeliveryFee(6, 2)).toBe(3.50);
    });

    it('devrait valider le calcul précis max : 10 km, 6 kg = 7.00', () => {
        expect(calculateDeliveryFee(10, 6)).toBe(7.00);
    });
});