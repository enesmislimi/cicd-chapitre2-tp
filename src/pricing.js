function calculatePricing(foodPrice, distanceInKm, hourOfDay) {
    // 1. Validation des données
    if (foodPrice < 0) throw new Error('Prix invalide');
    if (distanceInKm < 0) throw new Error('Distance invalide');

    // 2. Calcul des frais de base (2€ + 1€/km)
    let deliveryFee = 2 + (distanceInKm * 1);

    // 3. Majoration de nuit (entre 22h et 6h)
    // hourOfDay est un entier de 0 à 23. La nuit c'est >= 22 OU <= 6
    if (hourOfDay >= 22 || hourOfDay <= 6) {
        deliveryFee = deliveryFee * 1.5;
    }

    // 4. Livraison gratuite si la commande dépasse 50€
    if (foodPrice >= 50) {
        deliveryFee = 0;
    }

    // 5. On retourne le reçu détaillé
    return {
        foodPrice: foodPrice,
        deliveryFee: deliveryFee,
        total: foodPrice + deliveryFee
    };
}

module.exports = {
    calculatePricing
};