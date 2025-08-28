const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');



// Registrar novo usuário
exports.registrar = async (req, res) => {
    const { nome, email, senha, cargo, role } = req.body;

    try {
        const hash = await bcrypt.hash(senha, 10);

        const [result] = await db.query(
            'INSERT INTO usuarios (nome, email, senha, cargo, role) VALUES (?, ?, ?, ?, ?)',
            [nome, email, hash, cargo || 'funcionario', role || 'usuario']
        );

        const token = jwt.sign(
            { id: result.insertId, role: role || 'usuario' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(201).json({
            message: 'Usuário registrado com sucesso',
            id: result.insertId,
            role: role || 'usuario',
            cargo: cargo || 'funcionario',
            token
        });
    } catch (err) {
        console.error("Erro ao registrar usuário:", err);
        res.status(500).json({ error: 'Erro ao registrar usuário' });
    }
};


// Login
exports.login = async (req, res) => {
    const { email, senha } = req.body;

    try {
        console.log("Tentando login com:", email);

        const [rows] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        console.log("Resultado da query:", rows);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Credenciais inválidas' });
        }

        const usuario = rows[0];
        console.log("Usuário encontrado:", usuario);

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
        console.log("Senha correta?", senhaCorreta);

        if (!senhaCorreta) {
            return res.status(401).json({ message: 'Credenciais inválidas' });
        }

    const token = jwt.sign(
    { id: usuario.id, cargo: usuario.cargo, role: usuario.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
);


        res.json({ message: 'Login bem-sucedido', token });
    } catch (err) {
        console.error("Erro no login:", err);
        res.status(500).json({ error: 'Erro ao fazer login' });
    }
};

// Buscar usuário por ID
exports.buscarUsuario = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, nome, email, cargo, role FROM usuarios WHERE id=?',
            [req.params.id]
        );
        if (rows.length === 0) return res.status(404).json({ message: 'Usuário não encontrado' });
        res.json(rows[0]);
    } catch (err) {
        console.error("Erro ao buscar usuário:", err);
        res.status(500).json({ error: 'Erro ao buscar usuário' });
    }
};


//actualizar usuarios
exports.atualizarUsuario = async (req, res) => {
    console.log("REQ BODY:", req.body); // <--- ver se chega algo
    const { nome, email, cargo, role } = req.body;

    try {
        const [result] = await db.query(
            'UPDATE usuarios SET nome=?, email=?, cargo=?, role=? WHERE id=?',
            [nome, email, cargo || 'funcionario', role || 'usuario', req.params.id]
        );
        if (result.affectedRows === 0)
            return res.status(404).json({ message: 'Usuário não encontrado' });

        res.json({ message: 'Usuário atualizado com sucesso' });
    } catch (err) {
        console.error("Erro ao atualizar usuário:", err);
        res.status(500).json({ error: 'Erro ao atualizar usuário' });
    }
};



// Listar todos os usuários (apenas admin)
exports.listarUsuarios = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, nome, email, cargo, role FROM usuarios'
        );
        res.json(rows);
    } catch (err) {
        console.error("Erro ao listar usuários:", err);
        res.status(500).json({ error: 'Erro ao listar usuários' });
    }
};

// Deletar usuário (apenas admin)
exports.deletarUsuario = async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM usuarios WHERE id=?', [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Usuário não encontrado' });

        res.json({ message: 'Usuário deletado com sucesso' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao deletar usuário' });
    }
};
