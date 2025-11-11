class Repository {
    constructor() {
    }

    /*
      Helper
     */

    #loadFile(path) {
        return new Promise(resolve => {
            let req = new XMLHttpRequest();
            req.onload = function () {
                if (this.status === 200) {
                    resolve(this.responseText);
                } else {
                    resolve(null);
                }
            };

            req.onerror = function () {
                resolve(null);
            };

            req.open('GET', path);
            req.send();
        });
    }

    async loadJson(path) {
        let content = await this.#loadFile(path);
        return JSON.parse(content);
    }

    async init() {
        await this.#loadConfig();
    }

    async #loadConfig() {
        const path = 'config.json';
        this.config = await this.loadJson(path);
    }

    async loadWorkData(activeCollection) {
        this.activeCollection = activeCollection;
        this.citationSources = await this.loadCitationSources();
        this.targetTexts = await this.loadTargetTexts();
        this.citationSourceLinks = await this.loadCitationSourceLinks();
        this.targetTextLocationLinks = await this.loadTargetTextLocationLinks();
        this.activeTargetText = null;
        this.selectedTargetIds = [];
    }

    /*
      Getter
     */

    get websiteTitle() {
        return this.config['title'];
    }

    get collections() {
        return this.config['collections'];
    }

    clearSelectedTargetIds() {
        this.selectedTargetIds = [];
    }

    get isShowAll() {
        const storedValue = localStorage.getItem('showAll');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return false;
    }

    set isShowAll(value) {
        localStorage.setItem('showAll', value);
    }

    get isShowShort() {
        const storedValue = localStorage.getItem('showShort');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return false;
    }

    set isShowShort(value) {
        localStorage.setItem('showShort', value);
    }

    get isShowNotQuotedFuzzy() {
        const storedValue = localStorage.getItem('showNotQuotedFuzzy');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return true;
    }

    set isShowNotQuotedFuzzy(value) {
        localStorage.setItem('showNotQuotedFuzzy', value);
    }

    set isHideScrollbars(value) {
        localStorage.setItem('hideScrollbars', value);
    }

    get isHideScrollbars() {
        const storedValue = localStorage.getItem('hideScrollbars');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return false;
    }

    set isInvertPassageHighlight(value) {
        localStorage.setItem('invertPassageHighlight', value);
    }

    get isInvertPassageHighlight() {
        const storedValue = localStorage.getItem('invertPassageHighlight');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return false;
    }

    /*
        Filter
    */

    set isFilterEnabled(value) {
        localStorage.setItem('filterEnabled', value);
    }

    get isFilterEnabled() {
        const storedValue = localStorage.getItem('filterEnabled');
        if (!(storedValue === null)) {
            return storedValue === 'true';
        }
        return false;
    }

    get minCitationCount() {
        const storedValue = localStorage.getItem('minCitationCount');
        if (!(storedValue === null)) {
            return parseInt(storedValue);
        }
        return 1;
    }

    set minCitationCount(value) {
        localStorage.setItem('minCitationCount', value);
    }

    get maxCitationCount() {
        const storedValue = localStorage.getItem('maxCitationCount');
        if (!(storedValue === null)) {
            return parseInt(storedValue);
        }
        return -1;
    }

    set maxCitationCount(value) {
        localStorage.setItem('maxCitationCount', value);
    }

    get minSegmentCount() {
        const storedValue = localStorage.getItem('minSegmentCount');
        if (!(storedValue === null)) {
            return parseInt(storedValue);
        }
        return 2;
    }

    set minSegmentCount(value) {
        localStorage.setItem('minSegmentCount', value);
    }

    get maxSegmentCount() {
        const storedValue = localStorage.getItem('maxSegmentCount');
        if (!(storedValue === null)) {
            return parseInt(storedValue);
        }
        return -1;
    }

    set maxSegmentCount(value) {
        localStorage.setItem('maxSegmentCount', value);
    }

    /*
      Methods for loading from disk
     */

    /**
     * Load info with the following properties.
     * @property {String} author
     * @property {String} title
     */
    async loadCollectionInfo(collection) {
        const path = 'content/' + collection + '/info.json';
        return this.loadJson(path);
    }

    async loadSourceHtml() {
        return await this.#loadFile('content/' + this.activeCollection + '/source.html');
    }

    async loadTargetHtml(filename) {
        return await this.#loadFile('content/' + this.activeCollection + '/target/' + filename + '.html');
    }

    async loadCitationSources() {
        const path = 'content/' + this.activeCollection + '/citation_sources.json';
        const json_ob = await this.loadJson(path);

        let resultMap = new Map();
        for (let citationSource of json_ob) {
            resultMap.set(citationSource.my_id, citationSource);
        }

        return resultMap;
    }

    async loadCitationSourceLinks() {
        let path = 'content/' + this.activeCollection + '/citation_source_links.json';
        return this.loadJson(path);
    }

    async loadTargetTexts() {
        let path = 'content/' + this.activeCollection + '/target_texts.json';
        return this.loadJson(path);
    }

    async loadTargetTextLocationLinks() {
        let path = 'content/' + this.activeCollection + '/target_text_location_links.json';
        return this.loadJson(path);
    }

    async loadHomeTemplate() {
        return await this.#loadFile(`content/home/template.html`);
    }

    async loadReferenceContent(language) {
        let references_file = 'references_de.html';

        if (language === 'en') {
            references_file = 'references_en.html';
        }

        return await this.#loadFile(`content/home/${references_file}`);
    }

    updateFilterData(citationSourceId, citationCount, segmentCount) {
        let citationSource = this.citationSources.get(citationSourceId);
        citationSource['citationCount'] = citationCount;
        citationSource['segmentCount'] = segmentCount;
    }

    /*
      Methods for getting specific data
     */

    /**
     * Load a CitationSource
     * @property {String} my_id
     * @property {Object} source_segments
     */
    getCitationSource(citationSourceId) {

        if (this.citationSources.has(citationSourceId)) {
            return this.citationSources.get(citationSourceId);
        }

        throw `Could not find CitationSource for id: ${citationSourceId}`;
    }

    getTargetTexts(citationSourceId) {

        if (!citationSourceId) {
            return this.targetTexts;
        }

        for (let citationSourceLink of this.citationSourceLinks) {
            if (citationSourceLink.citation_source_id === citationSourceId) {
                let resultTargetTexts = [];

                for (let targetLocationSelection of citationSourceLink.target_location_selections) {
                    let targetLocationIds = targetLocationSelection.target_location_ids
                    let targetText = this.getTargetText(targetLocationSelection.target_text_id);

                    targetText.target_locations = targetText.target_locations.filter(targetLocation => targetLocationIds.includes(targetLocation.my_id))
                    resultTargetTexts.push(targetText);
                }

                return resultTargetTexts;
            }
        }

        throw `Could not find any TargetText for id: ${citationSourceId}`;
    }

    /**
     * Load a TargetText
     * @property {String} my_id
     */
    getTargetText(targetTextId) {

        for (let targetText of this.targetTexts) {
            if (targetText.my_id === targetTextId) {
                return Object.assign({}, targetText);
            }
        }

        throw `Could not find TargetText for id: ${targetTextId}`;
    }

    getTargetLocation(targetTextId, targetLocationId) {

        for (let targetText of this.targetTexts) {
            if (targetText.my_id === targetTextId) {
                for (let targetLocation of targetText.target_locations) {
                    if (targetLocation.my_id === targetLocationId) {
                        return targetLocation;
                    }
                }
            }
        }

        throw `Could not find TargetLocation for targetTextId: ${targetTextId} and targetLocationId: ${TargetLocationId}`;
    }

    getCitationSourceId(segmentId) {

        for (let citationSource of this.citationSources.values()) {
            for (let sourceSegment of citationSource.source_segments) {
                if (sourceSegment.my_id === segmentId) {
                    return citationSource.my_id;
                }
            }
        }

        throw `Could not find CitationSource for segmentId: ${segmentId}`;
    }

    getTargetTextLocationLinks(targetTextId) {
        let resultList = [];

        for (let targetTextLocationLink of this.targetTextLocationLinks) {
            if (targetTextLocationLink.target_text_id === targetTextId) {
                resultList.push(targetTextLocationLink);
            }
        }

        return resultList;
    }

    /**
     * Load a TargetTextLocationLink for the given targetLocationId.
     * @property {String} location_id
     * @property {String} target_text_id
     * @property {String} source_segment_start_id
     * @property {String} source_segment_end_id
     */
    getTargetTextLocationLink(targetLocationId) {

        for (let targetTextLocationLink of this.targetTextLocationLinks) {
            if (targetTextLocationLink.location_id === targetLocationId) {
                return targetTextLocationLink;
            }
        }

        throw `Could not find TargetTextLocationLink for targetLocationId: ${targetLocationId}`;
    }

    getTargetLocationId(targetTextId, sourceSegmentStartId, sourceSegmentEndId) {

        for (let targetTextLocationLink of this.targetTextLocationLinks) {
            if (targetTextLocationLink.target_text_id === targetTextId &&
                targetTextLocationLink.source_segment_start_id === sourceSegmentStartId &&
                targetTextLocationLink.source_segment_end_id === sourceSegmentEndId) {
                return targetTextLocationLink.location_id;
            }
        }

        throw 'Could not find TargetLocationId';
    }

    getSourceSegment(sourceSegmentId) {
        for (let citationSource of this.citationSources.values()) {
            for (let sourceSegment of citationSource.source_segments) {
                if (sourceSegment.my_id === sourceSegmentId) {
                    return sourceSegment;
                }
            }
        }

        throw `Could not find SourceSegment with id: ${sourceSegmentId}`;
    }

    getPreviousSegment(sourceSegmentId) {
        for (let citationSource of this.citationSources.values()) {
            for (let i = 0; i < citationSource.source_segments.length; i++) {
                let sourceSegment = citationSource.source_segments[i];

                if (sourceSegment.my_id === sourceSegmentId) {
                    if (i > 0) {
                        return citationSource.source_segments[i - 1];
                    } else {
                        throw `No previous SourceSegment for SourceSegment with id: ${sourceSegmentId}`;
                    }
                }
            }
        }

        throw `Could not get previous SourceSegment for SourceSegment with id: ${sourceSegmentId}`;
    }

    getNextSegment(sourceSegmentId) {
        for (let citationSource of this.citationSources.values()) {
            for (let i = 0; i < citationSource.source_segments.length; i++) {
                let sourceSegment = citationSource.source_segments[i];

                if (sourceSegment.my_id === sourceSegmentId) {
                    if (i + 1 < citationSource.source_segments.length) {
                        return citationSource.source_segments[i + 1];
                    } else {
                        throw `No next SourceSegment for SourceSegment with id: ${sourceSegmentId}`;
                    }
                }
            }
        }

        throw `Could not get next SourceSegment for SourceSegment with id: ${sourceSegmentId}`;
    }

    countCitations(citationSourceId) {

        for (let citationSourceLink of this.citationSourceLinks) {
            if (citationSourceLink.citation_source_id === citationSourceId) {

                let citationsCount = 0;
                for (let tls of citationSourceLink.target_location_selections) {
                    citationsCount += tls.target_location_ids.length
                }
                return citationsCount;
            }
        }

        throw `Could not get citation count for CitationSource with id: ${citationSourceId}`;
    }
}

export { Repository };