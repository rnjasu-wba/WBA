/**
 * Configuration UI Helper Functions
 * Generates food preference options based on config
 */

// Generate food preference HTML based on configuration
function generateFoodPreferenceHTML(type, ageGroup, index, name) {
    const config = getConfig();
    const prefs = config.menu.preferences;
    
    // If forcing single option, don't show radio buttons
    if (config.menu.forceSingleOption) {
        return `
            <div class="flex items-center gap-4 bg-gray-50 p-3 rounded">
                <span class="text-sm font-medium text-gray-700 flex-shrink-0">
                    ${name} ${index + 1}:
                </span>
                <span class="text-sm text-gray-600">
                    ${prefs[config.menu.defaultPreference].icon} 
                    ${prefs[config.menu.defaultPreference].label} (Fixed)
                </span>
            </div>
        `;
    }
    
    // Count enabled options
    const enabledOptions = [];
    if (prefs.vegetarian.enabled) enabledOptions.push(prefs.vegetarian);
    if (prefs.nonVegetarian.enabled) enabledOptions.push(prefs.nonVegetarian);
    
    // If only one option enabled, show it as fixed
    if (enabledOptions.length === 1) {
        const option = enabledOptions[0];
        return `
            <div class="flex items-center gap-4 bg-gray-50 p-3 rounded">
                <span class="text-sm font-medium text-gray-700 flex-shrink-0">
                    ${name} ${index + 1}:
                </span>
                <span class="text-sm text-gray-600">
                    ${option.icon} ${option.label} (Only option)
                </span>
            </div>
        `;
    }
    
    // Show radio buttons for multiple options
    let html = `
        <div class="flex items-center gap-4 bg-gray-50 p-3 rounded">
            <span class="text-sm font-medium text-gray-700 flex-shrink-0">${name} ${index + 1}:</span>
    `;
    
    if (prefs.vegetarian.enabled) {
        html += `
            <label class="flex items-center cursor-pointer">
                <input type="radio" name="food_${type}_${ageGroup}_${index}" 
                    value="${prefs.vegetarian.value}" checked
                    onchange="updateFoodPref('${type}', '${ageGroup}', ${index}, '${prefs.vegetarian.value}')"
                    class="w-4 h-4 text-green-600 border-gray-300">
                <span class="ml-2 text-sm">${prefs.vegetarian.icon} ${prefs.vegetarian.label}</span>
            </label>
        `;
    }
    
    if (prefs.nonVegetarian.enabled) {
        html += `
            <label class="flex items-center cursor-pointer">
                <input type="radio" name="food_${type}_${ageGroup}_${index}" 
                    value="${prefs.nonVegetarian.value}"
                    ${!prefs.vegetarian.enabled ? 'checked' : ''}
                    onchange="updateFoodPref('${type}', '${ageGroup}', ${index}, '${prefs.nonVegetarian.value}')"
                    class="w-4 h-4 text-red-600 border-gray-300">
                <span class="ml-2 text-sm">${prefs.nonVegetarian.icon} ${prefs.nonVegetarian.label}</span>
            </label>
        `;
    }
    
    html += `</div>`;
    return html;
}

// Get default food preference value
function getDefaultFoodPreference() {
    const config = getConfig();
    
    if (config.menu.forceSingleOption) {
        return config.menu.defaultPreference;
    }
    
    if (config.menu.preferences.vegetarian.enabled) {
        return config.menu.preferences.vegetarian.value;
    }
    
    if (config.menu.preferences.nonVegetarian.enabled) {
        return config.menu.preferences.nonVegetarian.value;
    }
    
    return 'veg'; // Fallback
}

// Update food preference UI for family members
function updateFoodPreferencesWithConfig(ageGroup) {
    const count = parseInt(document.getElementById(`members${ageGroup}`).value) || 0;
    const container = document.getElementById(`food_${ageGroup}`);
    
    if (count === 0) {
        container.classList.add('hidden');
        foodPreferences.family[ageGroup] = [];
    } else {
        container.classList.remove('hidden');
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const html = generateFoodPreferenceHTML('family', ageGroup, i, 'Member');
            container.innerHTML += html;
            
            if (!foodPreferences.family[ageGroup][i]) {
                foodPreferences.family[ageGroup][i] = getDefaultFoodPreference();
            }
        }
    }
    
    updatePricing();
}

// Update food preference UI for guests
function updateGuestFoodPreferencesWithConfig(ageGroup) {
    const count = parseInt(document.getElementById(`guests${ageGroup}`).value) || 0;
    const container = document.getElementById(`guestFood_${ageGroup}`);
    
    if (count === 0) {
        container.classList.add('hidden');
        foodPreferences.guests[ageGroup] = [];
    } else {
        container.classList.remove('hidden');
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const html = generateFoodPreferenceHTML('guests', ageGroup, i, 'Guest');
            container.innerHTML += html;
            
            if (!foodPreferences.guests[ageGroup][i]) {
                foodPreferences.guests[ageGroup][i] = getDefaultFoodPreference();
            }
        }
    }
    
    updatePricing();
}

// Make functions available globally
if (typeof window !== 'undefined') {
    window.generateFoodPreferenceHTML = generateFoodPreferenceHTML;
    window.getDefaultFoodPreference = getDefaultFoodPreference;
    window.updateFoodPreferencesWithConfig = updateFoodPreferencesWithConfig;
    window.updateGuestFoodPreferencesWithConfig = updateGuestFoodPreferencesWithConfig;
}
