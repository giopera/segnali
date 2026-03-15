document.addEventListener('DOMContentLoaded', () => {
    const lightCountSelect = document.getElementById('light-count');
    const lightGalleriesDiv = document.getElementById('light-galleries');
    const generateStatesButton = document.getElementById('generate-states');
    const outputTextarea = document.getElementById('output');
    const complementsContainer = document.getElementById('complements-container');

    const populateComplements = () => {
        complementarySymbols.forEach(symbol => {
            const item = document.createElement('div');
            item.classList.add('complement-item');
            item.innerHTML = `
                <div class="complement-item-main">
                    <img src="${symbol.imageUrl}" alt="${symbol.description}">
                    <label for="comp-${symbol.id}">${symbol.description}</label>
                </div>
                <div class="complement-item-options">
                    <div class="checkbox-main-group">
                        <input type="checkbox" id="pos-${symbol.id}-above" name="pos-${symbol.id}" value="above">
                        <label for="pos-${symbol.id}-above">Sopra</label>
                        <input type="checkbox" id="pos-${symbol.id}-below" name="pos-${symbol.id}" value="below">
                        <label for="pos-${symbol.id}-below">Sotto</label>
                    </div>
                </div>
            `;
            complementsContainer.appendChild(item);
        });
    };

    const updateLightGalleries = () => {
        const count = parseInt(lightCountSelect.value, 10);
        lightGalleriesDiv.innerHTML = '';
        for (let i = 1; i <= count; i++) {
            const galleryDiv = document.createElement('div');
            galleryDiv.classList.add('light-gallery');
            galleryDiv.innerHTML = `<div class="title">Light ${i}</div><div class="gallery-content" id="gallery-${i}"></div>`;
            lightGalleriesDiv.appendChild(galleryDiv);

            const galleryContent = document.getElementById(`gallery-${i}`);
            lightBehaviors.forEach(behavior => {
                const item = document.createElement('div');
                item.classList.add('gallery-item');
                item.dataset.behaviorId = behavior.id;
                item.innerHTML = `
                    <img src="${behavior.imageUrl}" alt="${behavior.description}">
                    <p>${behavior.description}</p>
                `;
                item.addEventListener('click', () => {
                    galleryContent.querySelectorAll('.gallery-item').forEach(el => el.classList.remove('selected'));
                    item.classList.add('selected');
                });
                galleryContent.appendChild(item);
            });
        }
    };

    const cartesian = (...args) => {
        const r = [], max = args.length - 1;
        function helper(arr, i) {
            for (let j = 0, l = args[i].length; j < l; j++) {
                const a = arr.slice(0);
                a.push(args[i][j]);
                if (i === max) r.push(a);
                else helper(a, i + 1);
            }
        }
        helper([], 0);
        return r;
    };

    const stateToFilename = (state) => {
        let filename = state.toLowerCase();
        
        // Handle special multi-blinks first
        if (filename.includes('(g-v)')) {
            filename = filename.replace('(g-v)', 'gxvx100');
        } else if (filename.includes('(g)-(v)')) {
            filename = filename.replace('(g)-(v)', 'gxvx');
        }

        // Handle single blinks
        filename = filename.replace(/\(r\)/g, 'rx');
        filename = filename.replace(/\(g\)/g, 'gx');
        filename = filename.replace(/\(v\)/g, 'vx');

        // Remove separators and any remaining parens
        filename = filename.replace(/[-+~()]/g, '');

        return filename;
    };

    const generateStates = () => {
        const count = parseInt(lightCountSelect.value, 10);
        const selectedBehaviors = [];
        for (let i = 1; i <= count; i++) {
            const selectedItem = document.querySelector(`#gallery-${i} .gallery-item.selected`);
            if (selectedItem) {
                const behaviorId = selectedItem.dataset.behaviorId;
                const behavior = lightBehaviors.find(b => b.id === behaviorId);
                selectedBehaviors.push(behavior);
            } else {
                alert(`Please select a behavior for Light ${i}.`);
                return;
            }
        }

        const aspectLists = selectedBehaviors.map(b => b.aspects);
        let baseCombinations = cartesian(...aspectLists);
        
        baseCombinations = baseCombinations.filter(combo => {
            for (let i = 0; i < combo.length - 1; i++) {
                if (combo[i] === 'OFF' && combo[i+1] !== 'OFF') {
                    return false;
                }
            }
            return true;
        });

        let generatedStates = new Set(baseCombinations.map(combo => {
            return combo.filter(aspect => aspect !== 'OFF').join('-');
        }).filter(state => state));

        const enabledComplements = Array.from(complementsContainer.querySelectorAll('input[type="checkbox"]:checked'))
            .filter(cb => cb.id.startsWith('pos-'));


        enabledComplements.forEach(cb => {
            console.log("Complementary value: ", cb);
            const symbolId = cb.id.replace('pos-', '').replace('-above', '').replace('-below', '');
            
            const symbol = complementarySymbols.find(s => s.id === symbolId);
            if (symbol) {
                const rule = symbol[cb.value];
                if (rule && rule.adds) {
                    rule.adds.forEach(state => generatedStates.add(state));
                }
            }
        });
        
        const finalStates = Array.from(generatedStates).filter(state => 
            validAspects.has(state) && state.split('-').length <= count
        );

        outputTextarea.value = finalStates.join(';');
    };


    lightCountSelect.addEventListener('change', updateLightGalleries);
    generateStatesButton.addEventListener('click', generateStates);

    // Initial setup
    populateComplements();
    updateLightGalleries();
});
