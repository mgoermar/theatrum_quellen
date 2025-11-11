class HomeScreen {
    constructor(repository) {
        this.repository = repository;
        this.targetTextContainer = document.getElementById('target_text_container');
        this.sourceTextContainer = document.getElementById('source_container');
        this.target_link_and_statistics_container = document.getElementById('target_link_and_statistics_container');
        this.map_container = document.getElementById('map_container');
    }

    async show() {
        //TODO: add real localization

        let lang = i18next.language;
        let ulElement = document.createElement('ul');

        for (let collection of this.repository.collections) {
            const info = await this.repository.loadCollectionInfo(collection);
            let liElement = document.createElement('li');
            let aElement = document.createElement('a');
            aElement.setAttribute('href', `index.html?work=${collection}&lang=${lang}`);
            aElement.appendChild(document.createTextNode(info.author + ': ' + info.title));
            liElement.appendChild(aElement);
            ulElement.appendChild(liElement);
        }

        let templateContent = await this.repository.loadHomeTemplate();
        this.sourceTextContainer.insertAdjacentHTML('beforeend', templateContent);

        const chooseWorkContainer = document.getElementById('choose_work_container');

        let pElement = document.createElement('h3');
        pElement.appendChild(document.createTextNode(i18next.t('chooseWork')));

        chooseWorkContainer.appendChild(pElement);
        chooseWorkContainer.appendChild(ulElement);

        let referenceContent = await this.repository.loadReferenceContent(lang);
        this.targetTextContainer.insertAdjacentHTML('afterbegin', referenceContent);

        this.targetTextContainer.style.flexBasis = "100%";
        this.target_link_and_statistics_container.style.flexBasis = "0%";

        this.map_container.style.flexBasis = "0%";
        this.map_container.style.border = "none";
    }
}

export { HomeScreen }