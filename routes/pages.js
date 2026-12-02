const fs = require('fs');
const path = require('path');
const express = require('express');

const router = express.Router();
const viewsDirectory = path.join(__dirname, '..', 'views');
const sections = ['Administrador', 'General', 'Usuario'];

sections.forEach((section) => {
    const sectionDirectory = path.join(viewsDirectory, section);
    const pages = fs.readdirSync(sectionDirectory)
        .filter((fileName) => fileName.endsWith('.ejs'));   //mete todas las paginas html

    pages.forEach((fileName) => {
        const pageName = fileName.slice(0, -4); //Las recorre y le quita el .ejs
        router.get(`/${section}/${pageName}.html`, (req, res) => {//por cada ejs crea un html
            res.render(path.join(section, pageName));   //renderiza ese html (que lo mete para que funcione en la app)
        });
    });
});

module.exports = router;
