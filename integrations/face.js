const axios = require("axios");

async function fetch(cardData) {
    const encodedCardName = encodeURIComponent(encodeURIComponent(cardData.card_name)); // Double encode the card name for the URL, required by the endpoint
    const url = `https://facetofacegames.com/apps/prod-indexer/buy/search/keyword/${encodedCardName}/pageSize/24/page/1/publishedF2FSell/1`;

    let response = await axios.get(url)
    let responseData = response.data.hits?.hits?.map(item => item["_source"]) || [];

    let matchingItem = responseData?.find(item => 
        item["General_Card_Name"].toLowerCase() == cardData.card_name.toLowerCase()
        && (item["Set"].toLowerCase() == cardData.set_name.toLowerCase() 
            || (cardData.promo && item["Set"].toLowerCase().startsWith(cardData.set_name.toLowerCase())))
        && item["Finish"].toLowerCase() == (cardData.foil ? cardData.foil : "Non-Foil").toLowerCase()
        && (item["Collector Number"] == parseInt(cardData.card_number) 
            || (cardData.promo && typeof item["Collector Number"] === "string" && item["Collector Number"].startsWith(cardData.card_number)))
        && item["General_Alternate_Art_Qualifier"]?.[0]?.toLowerCase() == (cardData.variant ? cardData.variant : "Default Art").toLowerCase()
        && item["publishedF2FSell"] == 1
    );

    if (matchingItem) {
        return matchingItem.variants[0].sellPrice;
    }

    console.error(`No matching item found for ${cardData.card_name} in set ${cardData.set_name} at Face to Face Games.`);
    return 0;
}

module.exports =  {
    fetch
};