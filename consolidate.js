const fs = require('fs');

const data = JSON.parse(fs.readFileSync('products.json', 'utf8'));

let finalRows = [];

// Header
finalRows.push("id,section,product_name,unit,mrp,sale_price,image_url,in_stock");

data.allProducts.forEach(p => {
    // try to find an existing row with same section and product_name
    let existing = finalRows.find(ri => ri.id !== "id" && ri.section === p.section && ri.product_name === p.product_name);
    
    if (existing) {
        existing.unit += ", " + (p.unit || "");
        existing.mrp += ", " + (p.mrp || 0);
        existing.sale_price += ", " + (p.sale_price || 0);
    } else {
        finalRows.push({
            id: p.id,
            section: p.section,
            product_name: p.product_name,
            unit: String(p.unit || ""),
            mrp: String(p.mrp || 0),
            sale_price: String(p.sale_price || 0),
            in_stock: String(p.in_stock || "Yes")
        });
    }
});

const csvStr = finalRows.map(r => typeof r === "string" ? r : `${r.id},${r.section},"${r.product_name}","${r.unit}","${r.mrp}","${r.sale_price}",,"${r.in_stock}"`).join('\n');

fs.writeFileSync('consolidated_sheet.csv', csvStr);
console.log('Saved to consolidated_sheet.csv');
