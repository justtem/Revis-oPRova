import { registerConsoleShortcuts } from 'vitest/node';
import { Produto } from '../models/Produto.js';

const LIMITE_NOME = 255;
const LIMITE_SKU = 10;

const MENSAGEM_ID_INVALIDO = 'ID de produto inválido.';
const MENSAGEM_NAO_ENCONTRADO = 'Produto não encontrado.';
const MENSAGEM_SKU_DUPLICADO = 'SKU já cadastrado.';
const MENSAGEM_DADOS_INVALIDOS =
    'Informe nome, SKU (até 10 caracteres), preço maior que zero e estoque inteiro maior ou igual a zero.';

export async function cadastrarProduto(req, res) {
    const produto = {
        nome: req.body.nome,
        sku: req.body.sku,
        estoque: req.body.estoque,
        preco: req.body.preco
    };

    if (typeof produto.nome !== 'string'
        || !produto.nome.trim()
        || produto.nome.trim().length > LIMITE_NOME
        || typeof produto.sku !== 'string'
        || !produto.sku.trim()
        || produto.sku.trim().length > LIMITE_SKU
        || typeof produto.preco !== 'number'
        ||!produto.preco > 0) {
            return res.status(400).json({
                mensagem:
                MENSAGEM_DADOS_INVALIDOS
            })
    }

    if (typeof produto.preco !== 'number' ||
          produto.preco <= 0) {
    return res.status(400).json({
           mensagem: MENSAGEM_DADOS_INVALIDOS
        });
    }

    if (!Number.isInteger(produto.estoque) || produto.estoque < 0) {
        return res.status(400).json({
            mensagem: 
               MENSAGEM_DADOS_INVALIDOS
        })
    }


    try {
        produto.nome = produto.nome.trim();
        produto.sku = produto.sku.trim().toUpperCase();

        const produtoExistente = await Produto.findOne({
            where: { sku: produto.sku}
        });

        if (produtoExistente && produtoExistente.id !== id) {
            return res.status(409).json({
                mensagem:
                MENSAGEM_SKU_DUPLICADO
            });
        }

        const produtoCadastrado = await Produto.create(produto);

        return res.status(201).json(produtoCadastrado);
    } catch (erro) {
        
        return res.status(500).json({
            mensagem: 'Erro ao cadastrar produto'
        })
    }

}

export async function listarProdutos(req, res){
    try {
        const produtos = await Produto.findAll({ order: [[ 'id', 'ASC']]});
        return res.status(200).json(produtos);
    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao listar produtos.'
        });
    }
}

export async function buscarProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem:
            MENSAGEM_ID_INVALIDO
        });
    }

    try {
        const produto = await Produto.findByPk(id);

        if (!produto) {
            return res.status(404).json({
                mensagem:
                MENSAGEM_NAO_ENCONTRADO
            });
        }

       return res.status(200).json(produto);
    } catch (erro) {
        mensagem: 
        'Erro ao buscar produto.'
    }
}

export async function atualizarProduto(req, res) {

    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: MENSAGEM_ID_INVALIDO})
    }

    const produto = {
        nome: req.body.nome,
        sku: req.body.sku,
        estoque: req.body.estoque,
        preco: req.body.preco
    };

    if (typeof produto.nome !== 'string'
        || !produto.nome.trim()
        || produto.nome.trim().length > LIMITE_NOME
        || typeof produto.sku !== 'string'
        || !produto.sku.trim()
        || produto.sku.trim().length > LIMITE_SKU
        || typeof produto.preco !== 'number'
        ||!produto.preco > 0) {
            return res.status(400).json({
                mensagem:
                MENSAGEM_DADOS_INVALIDOS
            })
    }

     if (produto.sku != null
        && (typeof produto.sku !== 'string'
            || produto.sku.trim().length > LIMITE_SKU )) {
                return res.status(400).json({
                    mensagem:
                    MENSAGEM_DADOS_INVALIDOS
                });
    }

    if (typeof produto.preco !== 'number' ||
          produto.preco <= 0) {
    return res.status(400).json({
           mensagem: MENSAGEM_DADOS_INVALIDOS
        });
    }

    if (!Number.isInteger(produto.estoque) || produto.estoque < 0) {
        return res.status(400).json({
            mensagem: 
               MENSAGEM_DADOS_INVALIDOS
        })
    }


    try {
        const produtoEncontrado = await Produto.findByPk(id);

        if (!produtoEncontrado) {
            return res.status(404).json({
                mensagem:
                MENSAGEM_NAO_ENCONTRADO
            });
        }

        produto.nome = produto.nome.trim();
        produto.sku = produto.sku.trim().toUpperCase();

        const produtoExistente = await Produto.findOne({
            where: { sku: produto.sku }
        });

        if (produtoExistente && produtoExistente.id !== id) {
            return res.status(409).json({
                mensagem:
                MENSAGEM_SKU_DUPLICADO
            });
        }

        await produtoEncontrado.update(produto);

        return res.status(200).json(produtoEncontrado);
    } catch (erro) {
        if (erro.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                mensagem:
                'Produto já cadastrado'
            });
        }
    }

    return res.status(500).json({
        mensagem:
        'Erro ao atualizar produto.'
    })
}

export async function excluirProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem:
            MENSAGEM_ID_INVALIDO
        });
    }

    try {
        const registroExcluidos = await Produto.destroy({
            where: {
                id: id
            }
        });

        if (registroExcluidos === 0) {
            return res.status(404).json({
                mensagem:
                MENSAGEM_NAO_ENCONTRADO
            });
        }

        return res.status(204).end();
    } catch (erro) {
        if (erro.name === 'SequelizeForerignKeyConstrairError') {
            return res.status(409).json({
                mensagem: 'Produto com histórico de expedições não pode ser excluido'
            });
        }

        return res.status(500).json({
            mensagem:
            'Erro ao excluir produto'
        })
    }
}
