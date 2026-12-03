const express = require('express');

const router = express.Router();

router.get(['/index', '/General/index.html'], (req, res) => {
    res.render('General/index');
});

router.get('/accesibilidad', (req, res) => {
    res.render('General/accesibilidad');
});

module.exports = router;
