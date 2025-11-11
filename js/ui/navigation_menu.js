class NavigationMenu {

    constructor(repository) {
        this.repository = repository;
        this.menuList = document.getElementById('menu_list');
    }

    async populateMenu() {
        let lang = i18next.language;

        this.menuList.innerText = '';
        let liHomeElement = document.createElement('li');
        let aHomeElement = document.createElement('a');
        aHomeElement.setAttribute('href', `index.html?lang=${lang}`);
        aHomeElement.appendChild(document.createTextNode('Home'));
        liHomeElement.appendChild(aHomeElement);
        this.menuList.appendChild(liHomeElement);

        for (let collection of this.repository.collections) {
            let info = await this.repository.loadCollectionInfo(collection);
            if (info == null) {
                continue;
            }
            let liElement = document.createElement('li');
            let aElement = document.createElement('a');
            aElement.setAttribute('href', `index.html?work=${collection}&lang=${lang}`);
            aElement.appendChild(document.createTextNode(info.author + ': ' + info.title));
            liElement.appendChild(aElement);
            this.menuList.appendChild(liElement);
        }
    }
}

export { NavigationMenu }