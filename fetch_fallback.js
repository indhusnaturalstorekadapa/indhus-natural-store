const fs = require('fs');

async function doFetch() {
  const handler = require('./api/products.js');
  
  // Mock res
  const res = {
    setHeader: () => {},
    status: function(code) {
        return this;
    },
    json: function(data) {
        this.data = data;
        return this;
    },
    end: () => {}
  };
  
  await handler({method: 'GET'}, res);
  
  if(res.data && res.data.success && res.data.sections) {
      const apiCategories = [];
      const COLOR_CLASSES = ['pc1','pc2','pc3','pc4','pc5','pc6','pc7','pc8'];
      const SECTION_ICONS = {
          'Pure Ghee': '🐄', 'pure-ghee': '🐄', 'Ghee': '🐄', 'ghee': '🐄',
          'Honey': '🍯', 'honey': '🍯',
          'Oils': '🫒', 'oils': '🫒', 'Cold Pressed Oils': '🫒',
          'Dry Fruit Combo': '🎁', 'dry-fruit-combo': '🎁', 'Combos': '🎁', 'Dry Fruit Combos': '🎁',
          'Pickles': '🍗', 'pickles': '🍗', 'Non Veg Pickles': '🍗', 'non-veg-pickles': '🍗',
          'Coming Soon': '🔜', 'coming-soon': '🔜',
          'Dry Fruits': '🥜', 'dry-fruits': '🥜',
          'Chocolates': '🍫', 'chocolates': '🍫',
          'Seeds': '🌿', 'seeds': '🌿',
          'Laddoos': '🟡', 'laddoos': '🟡', 'Healthy Ladoo': '🟡', 'healthy-ladoo': '🟡',
          'Snacks': '🍿', 'snacks': '🍿',
      };
      
      Object.entries(res.data.sections).forEach(([sectionName, apiProducts]) => {
          const sectionId = sectionName.toLowerCase().replace(/\s+/g, '-');
          const catProducts = apiProducts.map((apiProd, idx) => {
              const prodId = apiProd.id || (9000 + idx);
              const isComingSoon = sectionName.toLowerCase().includes('coming soon') ||
                                   (apiProd.in_stock || '').toString().toLowerCase() === 'coming soon' ||
                                   (Number(apiProd.price1) === 0 && Number(apiProd.mrp1) === 0);

              const sizes = [];
              const s1 = (apiProd.size1 || '').toString().trim();
              const p1 = Number(apiProd.price1) || 0;
              const m1 = Number(apiProd.mrp1) || 0;
              if (s1) { sizes.push({ label: s1, price: p1, mrp: m1 }); }
              const s2 = (apiProd.size2 || '').toString().trim();
              const p2 = Number(apiProd.price2) || 0;
              const m2 = Number(apiProd.mrp2) || 0;
              if (s2 && (p2 > 0 || m2 > 0)) { sizes.push({ label: s2, price: p2, mrp: m2 }); }

              if (sizes.length === 0) {
                  const oldUnit = (apiProd.unit || apiProd.size1 || '-').toString().trim();
                  const oldPrice = Number(apiProd.sale_price) || Number(apiProd.price1) || 0;
                  const oldMrp = Number(apiProd.mrp) || Number(apiProd.mrp1) || 0;
                  sizes.push({ label: oldUnit, price: oldPrice, mrp: oldMrp });
              }

              const hasSizeVariants = sizes.length > 1;
              const defaultPrice = sizes[0] ? sizes[0].price : 0;
              const defaultMrp = sizes[0] ? sizes[0].mrp : 0;

              return {
                  id: Number(prodId),
                  name: apiProd.product_name || 'Unknown',
                  tag: sizes.length > 0 ? sizes[0].label.toUpperCase() : '',
                  icon: SECTION_ICONS[sectionName] || SECTION_ICONS[sectionId] || '🛒',
                  image_url: apiProd.image || apiProd.image_url || null,
                  price: defaultPrice,
                  mrp: defaultMrp,
                  sizes: sizes,
                  hasSizeVariants: hasSizeVariants,
                  cls: COLOR_CLASSES[(Number(prodId) - 1) % COLOR_CLASSES.length] || 'pc1',
                  desc: apiProd.description || '',
                  in_stock: isComingSoon ? false : (apiProd.in_stock || 'Yes').toString().toLowerCase() === 'yes',
                  comingSoon: isComingSoon,
                  fromAPI: true
              };
          });

          apiCategories.push({
              id: sectionId,
              label: sectionName.toUpperCase(),
              title: sectionName,
              bg: apiCategories.length % 2 === 0 ? '#F4EBE0' : '#FBF5E8',
              products: catProducts
          });
      });
      
      const dataContent = 'const FALLBACK_CATEGORIES = ' + JSON.stringify(apiCategories, null, 2) + ';\n';
      fs.writeFileSync('data.js', dataContent);
      console.log('Successfully wrote hardcoded data to data.js!');
  } else {
      console.error('Failed to get sections', res.data);
  }
}
doFetch();
