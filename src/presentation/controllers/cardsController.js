export const createCardController = (cardService) => {
    
    const createCard = async (req, res) => {
        const data = req.body;
        let result = await cardService.create(data);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (newCard) => {
                res.status(201).json(newCard);
            }
        );
    }

    const findCardByID = async (req, res) => {
        const cardId = req.params.id
        let result = await cardService.getById(cardId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (card) => {
                res.status(200).json({
                    id: card.id,
                    color: card.color,
                    value: card.value,
                    gameId: card.gameId,
                    createdAt: card.createdAt
                });
            }
        );
    }

    const updateCardbyID = async (req,res) => {
        const cardId = req.params.id;
        const data = req.body;
        let result = await cardService.updateById(cardId, data);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (card) => {
                res.status(200).json(card);
            }
        );
    }

    const deleteCardbyID = async (req,res) => {
        const cardId = req.params.id
        let result = await cardService.deleteById(cardId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(204).json(data);
            }
        );
    }

    return{
        createCard, findCardByID, updateCardbyID, deleteCardbyID
    }
}