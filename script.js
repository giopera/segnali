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
                    <input type="checkbox" id="comp-${symbol.id}" data-symbol-id="${symbol.id}">
                    <img src="${symbol.imageUrl}" alt="${symbol.description}">
                    <label for="comp-${symbol.id}">${symbol.description}</label>
                </div>
                <div class="complement-item-options">
                    <div class="radio-group">
                        <input type="radio" id="pos-${symbol.id}-above" name="pos-${symbol.id}" value="above" checked>
                        <label for="pos-${symbol.id}-above">Above</label>
                        <input type="radio" id="pos-${symbol.id}-below" name="pos-${symbol.id}" value="below">
                        <label for="pos-${symbol.id}-below">Below</label>
                    </div>
                    <div class="checkbox-group">
                        <input type="checkbox" id="dash-${symbol.id}">
                        <label for="dash-${symbol.id}">Dashed</label>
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
        const baseCombinations = cartesian(...aspectLists);
        
        let generatedStates = new Set(baseCombinations.map(combo => {
            return combo.filter(aspect => aspect !== 'OFF').join('-');
        }).filter(state => state));

        const enabledComplements = Array.from(complementsContainer.querySelectorAll('input[type="checkbox"]:checked'))
            .filter(cb => cb.id.startsWith('comp-'));

        enabledComplements.forEach(cb => {
            const symbolId = cb.dataset.symbolId;
            const symbol = complementarySymbols.find(s => s.id === symbolId);
            if (symbol) {
                const position = document.querySelector(`input[name="pos-${symbolId}"]:checked`).value;
                const isDashed = document.getElementById(`dash-${symbolId}`).checked;

                if (isDashed) {
                    console.warn(`"Dashed" logic for symbol ${symbolId} is not yet implemented.`);
                }

                const rule = symbol[position];
                if (rule && rule.adds) {
                    rule.adds.forEach(state => generatedStates.add(state));
                }
            }
        });

        // Only keep states that are listed in the valid aspects set
        // validAspects contains strings like "R-Y", "(Y-G)", etc. which
        // correspond directly to the state string we build earlier, so there's
        // no need to normalize to a filename before checking.
        console.log('Generated states before filtering:', generatedStates);
        const finalStates = Array.from(generatedStates).filter(state => 
            validAspects.has(state)
        );

        outputTextarea.value = finalStates.join(';');
    };


    lightCountSelect.addEventListener('change', updateLightGalleries);
    generateStatesButton.addEventListener('click', generateStates);

    // Initial setup
    populateComplements();
    updateLightGalleries();
});
