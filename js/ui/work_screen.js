// noinspection JSMethodCanBeStatic
import {Pagemap} from "./pagemap.js";

class WorkScreen {

    constructor(repository) {
        this.repository = repository;
        this.targetTextContainer = document.getElementById('target_text_container');
        this.targetLinkContainer = document.getElementById('target_link_container');
        this.sourceTextContainer = document.getElementById('source_container');
        this.segmentElements = document.getElementsByClassName('source_segment');
        this.statisticsContainer = document.getElementById('statistics_container');

        this.onSourceSegmentClick = (event) => {
            this.repository.clearSelectedTargetIds();
            this.#clearShortQuoteHighlights();
            this.#clearSelectedSourceSegmentHighlight();
            this.targetTextContainer.innerText = i18next.t('please_select_quote');
            let citationSourceId = parseInt(event.target.id.split('_')[1]);
            this.#selectCitationSource(citationSourceId);
        };

        this.onLinkListMouseLeave = () => {
            if (this.currentSelectedLinkElement != null) {
                let citationSourceId = parseInt(this.currentSelectedLinkElement.id.split('_')[1]);
                let startSegmentId = parseInt(this.currentSelectedLinkElement.getAttribute('data-start-segment-id'));
                let endSegmentId = parseInt(this.currentSelectedLinkElement.getAttribute('data-end-segment-id'));
                this.#highlightSourceSegment(citationSourceId, startSegmentId, endSegmentId, 'selected_source_segment_highlight', null);
                this.#selectLink(this.currentSelectedLinkElement.id);
            }
        };

        this.onLinkMouseEnter = (event) => {
            this.#clearSelectedSourceSegmentHighlight();
            this.#clearSelectedLink();

            if (!event.target.id) {
                return;
            }

            let citationSourceId = parseInt(event.target.id.split('_')[1]);
            let startSegmentId = parseInt(event.target.getAttribute('data-start-segment-id'));
            let endSegmentId = parseInt(event.target.getAttribute('data-end-segment-id'));

            this.#highlightSourceSegment(citationSourceId, startSegmentId, endSegmentId, 'selected_source_segment_highlight', null);
        };

        this.onLinkMouseLeave = () => {
            this.#clearSelectedSourceSegmentHighlight();
        };

        this.onTargetLocationClick = (event) => {
            let targetLocationId = parseInt(event.target.id);
            let targetTextLocationLink = this.repository.getTargetTextLocationLink(targetLocationId);
            let targetTextId = targetTextLocationLink.target_text_id;
            let citationSourceId = this.repository.getCitationSourceId(targetTextLocationLink.source_segment_start_id);
            let citationSourceElement = document.getElementById(citationSourceId);

            if (this.repository.selectedTargetIds.length === 0) {
                this.#clearShortQuoteHighlights();
                this.#clearSelectedSourceSegmentHighlight();
                // this.#clearTargetLocationSelection();

                this.#selectCitationSource(citationSourceId);
                this.#scrollToChildOfContainer(this.sourceTextContainer, citationSourceElement);

                let linkId = 'link_' + citationSourceId + '_' + targetTextId + '_' + targetLocationId;
                this.#selectLink(linkId);
                let linkElement = document.getElementById(linkId);
                this.currentSelectedLinkElement = linkElement;

                this.#highlightSourceSegment(citationSourceId, targetTextLocationLink.source_segment_start_id,
                    targetTextLocationLink.source_segment_end_id, 'selected_source_segment_highlight', null);

                this.#scrollToChildOfContainer(this.targetLinkContainer, linkElement);

                let selectedHighlights= document.querySelectorAll('.selected_target_location');
                for (let sh of selectedHighlights) {
                    sh.classList.remove('selected_target_location');
                    sh.classList.add('target_location_highlight');
                }

                event.target.classList.remove('target_location_highlight');
                event.target.classList.add('selected_target_location');

                if (this.repository.isShowAll) {
                    this.#highlightAllSourceSegments([targetTextLocationLink.target_text_id], citationSourceId);
                }
            } else {
                this.#scrollToChildOfContainer(this.sourceTextContainer, citationSourceElement);
            }
        };

        this.onLinkTargetLocationClick = async (event) => {
            this.#clearShortQuoteHighlights();
            this.#clearSourceSegmentHighlight();
            this.#clearSelectedLink();
            this.currentSelectedLinkElement = event.target;
            this.#selectLink(event.target.id);

            let idParts = event.target.id.split('_');
            let citationSourceId = parseInt(idParts[1]);
            let targetTextId = parseInt(idParts[2]);
            let targetLocationId = parseInt(idParts[3]);
            let targetText = this.repository.getTargetText(targetTextId);

            this.repository.activeTargetText = targetText;
            let targetLocation = this.repository.getTargetLocation(targetText.my_id, targetLocationId);
            await this.#displayTarget();

            let selectedTargetElement = document.getElementById(targetLocation.my_id);
            selectedTargetElement.classList.add('selected_target_location');
            selectedTargetElement.addEventListener('click', this.onTargetLocationClick, false);

            this.#scrollToChildOfContainer(this.targetTextContainer, selectedTargetElement);

            this.#highlightTargetLocation();

            if (this.repository.isShowAll) {
                this.#highlightAllSourceSegments([targetText.my_id], citationSourceId);
            }

            let selectedCitationSourceElement = document.getElementById(citationSourceId.toString());
            if (!this.#isElementInViewport(selectedCitationSourceElement)) {
                this.#scrollToChildOfContainer(this.sourceTextContainer, selectedCitationSourceElement);
            }
        };

        this.onLinkTargetClick = async (event) => {
            let idParts = event.target.id.split('_');
            let targetTextId = parseInt(idParts[1]);
            let targetText = this.repository.getTargetText(targetTextId);
            this.repository.activeTargetText = targetText;
            this.#clearShortQuoteHighlights();
            await this.#displayTarget();

            this.#highlightTargetLocation();

            if (this.repository.selectedTargetIds.length === 0) {
                this.#clearSourceSegmentHighlight();

                if (this.repository.isShowAll) {
                    this.#highlightAllSourceSegments([targetText.my_id], null);
                }
            }
        }

        this.onImportantCitationSourceLinkClick = (event) => {
            this.targetTextContainer.innerText = i18next.t('please_select_quote');
            let citationSourceId = parseInt(event.target.id.split('_')[1]);
            this.#clearShortQuoteHighlights();
            this.#selectCitationSource(citationSourceId);
            this.#scrollToChildOfContainer(this.sourceTextContainer, this.currentSelectedCitationSourceElement);
        };

        this.onSourceSegmentHighlightClick = (event) => {
            let idParts = event.currentTarget.id.split('_');

            let sourceSegmentStartId = parseInt(idParts[1]);
            let sourceSegmentEndId = parseInt(idParts[2]);
            let citationSourceId = this.repository.getCitationSourceId(sourceSegmentStartId);
            let targetTextId = this.repository.activeTargetText.my_id;
            let targetLocationId = this.repository.getTargetLocationId(targetTextId, sourceSegmentStartId, sourceSegmentEndId);

            this.#clearSourceSegmentHighlight();
            this.#clearSelectedLink();
            this.#clearTargetLocationSelection();
            this.#clearSelectedSourceSegmentHighlight();

            this.#selectCitationSource(citationSourceId);

            let linkId = 'link_' + citationSourceId + '_' + targetTextId + '_' + targetLocationId;
            this.#selectLink(linkId);
            let linkElement = document.getElementById(linkId);
            this.currentSelectedLinkElement = linkElement;

            this.#highlightSourceSegment(citationSourceId, sourceSegmentStartId, sourceSegmentEndId, 'selected_source_segment_highlight', null);
            this.#scrollToChildOfContainer(this.targetLinkContainer, linkElement);

            if (this.repository.isShowAll) {
                this.#highlightAllSourceSegments([targetTextId], citationSourceId);
            }

            let selectedTargetElement = document.getElementById(targetLocationId);
            selectedTargetElement.classList.add('selected_target_location');
            this.#scrollToChildOfContainer(this.targetTextContainer, selectedTargetElement);

            event.stopPropagation();
        };
    }

    #highlightTargetLocation() {

        for (let matchElement of document.querySelectorAll('.target_location:not(.selected_target_location)')) {
            matchElement.classList.add('target_location_highlight');
            matchElement.addEventListener('click', this.onTargetLocationClick, false);
        }
    }

    #clearTargetLocationHighlight() {
        let selectedMatches = document.querySelectorAll('.target_location_highlight');

        selectedMatches.forEach((element) => {
            element.classList.remove('target_location_highlight');
        });
    }

    #clearTargetLocationSelection() {
        let selectedMatches = document.getElementsByClassName('selected_target_location');
        for (let selectedMatch of selectedMatches) {
            selectedMatch.classList.remove('selected_target_location');
        }
    }

    #clearSelectedLink() {
        let selectedLinks = document.getElementsByClassName('link_selected');
        for (let selectedLink of selectedLinks) {
            selectedLink.classList.remove('link_selected');
        }
    }

    #clearSourceSegmentGraphHighlight() {
        for (let i = 0; i < this.segmentElements.length; i++) {
            let segmentElement = this.segmentElements[i];
            segmentElement.classList.remove('source_segment_graph_highlight');
        }
    }

    #clearPassageGraphHighlight() {
        let passageElements= document.querySelectorAll('.passage_graph_highlight');
        for (let pe of passageElements) {
            pe.classList.remove('passage_graph_highlight');
        }
    }

    #clearSourceSegmentHighlight() {
        let parentNodes = document.querySelectorAll('.source_segment_highlight,.source_segment_highlight_other,.source_segment_highlight_both');

        for (let parentNode of parentNodes) {
            let children = parentNode.children;

            while (children.length > 0) {
                parentNode.insertAdjacentElement('beforebegin', children[0]);
            }
        }
        Array.from(parentNodes).forEach(e => e.remove());
    }

    #removeCitationSourceSelection() {
        let selectedMCitationSourceElements = document.getElementsByClassName('citation_source_selected');
        for (let selectedCitationSourceElement of selectedMCitationSourceElements) {
            selectedCitationSourceElement.classList.remove('citation_source_selected');
        }
    }

    #markSelectedCitationSource(id) {
        let selectedCitationSourceSpan = document.getElementById(id);
        selectedCitationSourceSpan.classList.add('citation_source_selected');
    }

    #selectCitationSource(citationSourceId) {
        this.#clearSelectedLink();
        this.#clearSourceSegmentHighlight();
        this.repository.clearSelectedTargetIds();
        this.currentSelectedLinkElement = null;
        this.#removeCitationSourceSelection();
        this.#markSelectedCitationSource(citationSourceId);
        this.#displayLinks(citationSourceId);
        this.#displayStatistics(citationSourceId);

        this.currentSelectedCitationSourceElement = document.getElementById(citationSourceId);
    }

    #clearSelectedSourceSegmentHighlight() {
        let parentNode = document.getElementsByClassName('selected_source_segment_highlight')[0];
        if (!parentNode) {
            return
        }

        let children = parentNode.children;

        while (children.length > 0) {
            parentNode.insertAdjacentElement('beforebegin', children[0]);
        }

        parentNode.remove();
    }

    #selectLink(id) {
        let link = document.getElementById(id);
        link.setAttribute('class', 'link_selected');
    }

    #scrollToChildOfContainer(container, child) {
        let childTopPos = 0;

        if (child) {
            childTopPos = child.offsetTop;
        }

        container.scrollTop = Math.max(0, childTopPos - 30);
    }

    #isElementInViewport(el) {
        let rect = el.getBoundingClientRect();

        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }

    #highlightAllSourceSegments(targetTextIds, activeCitationSourceId) {
        if (targetTextIds.length === 0) {
            return;
        }

        let segments = [];

        for (let i = 0; i < targetTextIds.length; i++) {
            let targetTextId = targetTextIds[i];
            let targetTextLocationLinks = this.repository.getTargetTextLocationLinks(targetTextId);

            let klass = 'source_segment_highlight';

            if (i === 1) {
                klass = 'source_segment_highlight_other';
            }

            targetTextLocationLinks.sort((a, b) => a.source_segment_start_id - b.source_segment_start_id);

            for (let targetTextLocationLink of targetTextLocationLinks) {
                let citationSourceId = this.repository.getCitationSourceId(targetTextLocationLink.source_segment_start_id);

                if (citationSourceId === activeCitationSourceId) {
                    continue;
                }

                let startSourceSegment = this.repository.getSourceSegment(targetTextLocationLink.source_segment_start_id);
                let endSourceSegment = this.repository.getSourceSegment(targetTextLocationLink.source_segment_end_id);

                let start = startSourceSegment.start;
                let end = endSourceSegment.end;

                let overlappingPositions = [];

                for (let j = 0; j < segments.length; j++) {
                    let segment = segments[j];

                    if (citationSourceId !== segment.citationSourceId) {
                        continue;
                    }

                    if ((start >= segment.start && start <= segment.end) ||
                        (end >= segment.start && end <= segment.end) ||
                        (start < segment.start && end > segment.end)) {
                        overlappingPositions.push(j);
                    }
                }

                if (overlappingPositions.length === 0) {
                    let segment = {};
                    segment.klass = klass;
                    segment.citationSourceId = citationSourceId;
                    segment.start = startSourceSegment.start;
                    segment.end = endSourceSegment.end;
                    segment.start_id = targetTextLocationLink.source_segment_start_id;
                    segment.end_id = targetTextLocationLink.source_segment_end_id;
                    segments.push(segment);
                } else if (i === 0) {
                    let segment = {};
                    segment.klass = klass;
                    segment.citationSourceId = citationSourceId;

                    let firstConflictPosition = overlappingPositions[0];
                    let lastConflictPosition = overlappingPositions[overlappingPositions.length - 1];

                    let firstConflictingSegment = segments[firstConflictPosition];
                    let lastConflictingSegment = segments[lastConflictPosition];

                    if (start < firstConflictingSegment.start) {
                        segment.start = start;
                        segment.start_id = targetTextLocationLink.source_segment_start_id;
                    } else {
                        segment.start = firstConflictingSegment.start;
                        segment.start_id = firstConflictingSegment.start_id;
                    }

                    if (end > lastConflictingSegment.end) {
                        segment.end = end;
                        segment.end_id = targetTextLocationLink.source_segment_end_id;
                    } else {
                        segment.end = lastConflictingSegment.end;
                        segment.end_id = lastConflictingSegment.end_id;
                    }

                    segments.splice(firstConflictPosition, overlappingPositions.length);
                    segments.splice(firstConflictPosition, 0, segment);
                } else {
                    // This whole else block is currently not used as we do not allow for comparison of multiple
                    // texts
                    let firstConflictPosition = overlappingPositions[0];
                    let lastConflictPosition = overlappingPositions[overlappingPositions.length - 1];

                    let firstConflictingSegment = segments[firstConflictPosition];
                    let lastConflictingSegment = segments[lastConflictPosition];

                    if (start < firstConflictingSegment.start) {
                        let prevSegment = this.repository.getPreviousSegment(firstConflictingSegment.start_id);

                        let newSegment = {};
                        newSegment.klass = klass;
                        newSegment.citationSourceId = citationSourceId;
                        newSegment.start = start;
                        newSegment.end = prevSegment.end;
                        newSegment.start_id = targetTextLocationLink.source_segment_start_id;
                        newSegment.end_id = prevSegment.my_id;

                        segments.splice(firstConflictPosition, 0, newSegment);
                        overlappingPositions = overlappingPositions.map(x => x + 1);
                        firstConflictPosition += 1;
                        lastConflictPosition += 1;
                    } else if (start > firstConflictingSegment.start && firstConflictingSegment.klass !== 'source_segment_highlight_both') {
                        let prevSegment = this.repository.getPreviousSegment(targetTextLocationLink.source_segment_start_id);

                        let newSegment = {};
                        newSegment.klass = klass;
                        newSegment.citationSourceId = citationSourceId;
                        newSegment.start = firstConflictingSegment.start;
                        newSegment.end = prevSegment.end;
                        newSegment.start_id = firstConflictingSegment.start_id;
                        newSegment.end_id = prevSegment.my_id;

                        firstConflictingSegment.start = start;
                        firstConflictingSegment.start_id = targetTextLocationLink.source_segment_start_id;

                        segments.splice(firstConflictPosition, 0, newSegment);
                        overlappingPositions = overlappingPositions.map(x => x + 1);
                        firstConflictPosition += 1;
                        lastConflictPosition += 1;
                    }

                    if (end > lastConflictingSegment.end) {
                        let nextSegment = this.repository.getNextSegment(lastConflictingSegment.end_id);

                        let newSegment = {};
                        newSegment.klass = klass;
                        newSegment.citationSourceId = citationSourceId;
                        newSegment.start = nextSegment.start;
                        newSegment.end = end;
                        newSegment.start_id = nextSegment.my_id;
                        newSegment.end_id = targetTextLocationLink.source_segment_end_id;

                        segments.splice(lastConflictPosition + 1, 0, newSegment);
                    } else if (end < lastConflictingSegment.end && lastConflictingSegment.klass !== 'source_segment_highlight_both') {
                        let nextSegment = this.repository.getNextSegment(targetTextLocationLink.source_segment_end_id);

                        let newSegment = {};
                        newSegment.klass = klass;
                        newSegment.citationSourceId = citationSourceId;
                        newSegment.start = nextSegment.start;
                        newSegment.end = lastConflictingSegment.end;
                        newSegment.start_id = nextSegment.my_id;
                        newSegment.end_id = lastConflictingSegment.end_id;

                        lastConflictingSegment.end = end;
                        lastConflictingSegment.end_id = targetTextLocationLink.source_segment_end_id;

                        segments.splice(lastConflictPosition + 1, 0, newSegment);
                    }

                    firstConflictingSegment.klass = 'source_segment_highlight_both';
                    lastConflictingSegment.klass = 'source_segment_highlight_both';

                    let segmentsToAdd = [];
                    for (let j = 1; j < overlappingPositions.length; j++) {
                        let leftPos = overlappingPositions[j - 1];
                        let rightPos = overlappingPositions[j];
                        let leftSegment = segments[leftPos];
                        let rightSegment = segments[rightPos];

                        if (leftSegment.end < rightSegment.start) {
                            let nextSegment = this.repository.getNextSegment(leftSegment.end_id);
                            let previousSegment = this.repository.getPreviousSegment(rightSegment.start_id);

                            let newSegment = {};
                            newSegment.klass = klass;
                            newSegment.citationSourceId = citationSourceId;
                            newSegment.start = nextSegment.start;
                            newSegment.end = previousSegment.end;
                            newSegment.start_id = nextSegment.my_id;
                            newSegment.end_id = previousSegment.my_id;

                            segmentsToAdd.push({'position': rightPos, 'segment': newSegment});
                        }
                    }

                    for (let j = segmentsToAdd.length - 1; j >= 0; j--) {
                        segments.splice(segmentsToAdd[j].position, 0, segmentsToAdd[j].segment);
                    }
                }
            }
        }

        for (let segment of segments) {
            let id = 'sourceSegmentHighlight_' + segment.start_id + '_' + segment.end_id;
            this.#highlightSourceSegment(segment.citationSourceId, segment.start_id, segment.end_id, segment.klass, id);
        }

        let highlightElements = document.getElementsByClassName('source_segment_highlight');

        for (let highlightElement of highlightElements) {
            highlightElement.addEventListener('click', this.onSourceSegmentHighlightClick, true);
        }
    }

    #highlightSourceSegment(citationSourceId, startSegmentId, endSegmentId, klass, id) {

        let selectedMatchSpan = document.createElement('span');
        selectedMatchSpan.setAttribute('class', klass);

        if (id) {
            selectedMatchSpan.setAttribute('id', id);
        }

        let citationSourceElement = document.getElementById(citationSourceId);
        let segments = citationSourceElement.children;
        let segmentsToAdd = [];
        let appendNodePos = -1;

        let add = false;

        for (let segmentPosition = 0; segmentPosition < segments.length; segmentPosition++) {
            let segmentFullId = segments[segmentPosition].id;
            let segmentId = -1;

            if (!(segmentFullId === '')) {
                let childIdParts = segmentFullId.split('_');
                segmentId = parseInt(childIdParts[2]);
            }

            if (add) {
                segmentsToAdd.push(segments[segmentPosition]);

                if (segmentId === endSegmentId) {
                    break;
                }
            } else if (segmentId === startSegmentId) {
                segmentsToAdd.push(segments[segmentPosition]);

                if (segmentPosition > 0) {
                    appendNodePos = segmentPosition - 1;
                }

                if (segmentId === endSegmentId) {
                    break;
                }

                add = true;
            }
        }

        for (let segmentToAdd of segmentsToAdd) {
            selectedMatchSpan.appendChild(segmentToAdd);
        }

        if (appendNodePos !== -1) {
            let nextNode = segments[appendNodePos];
            nextNode.insertAdjacentElement('afterend', selectedMatchSpan);
        } else {
            citationSourceElement.insertAdjacentElement('afterbegin', selectedMatchSpan);
        }
    }

    #highlightShortQuotes() {
        for (let tt of this.repository.getTargetTexts()) {
            let targetTextLocationLinks = this.repository.getTargetTextLocationLinks(parseInt(tt.my_id));

            for (let targetTextLocationLink of targetTextLocationLinks) {
                let targetLocation = this.repository.getTargetLocation(targetTextLocationLink.target_text_id, targetTextLocationLink.location_id);

                if (targetLocation.text.split(" ").length >= 5) {
                    continue;
                }

                const startSegmentId = parseInt(targetTextLocationLink.source_segment_start_id);
                const endSegmentId = parseInt(targetTextLocationLink.source_segment_end_id);
                const citationSourceId = this.repository.getCitationSourceId(startSegmentId);

                let citationSourceElement = document.getElementById(citationSourceId);
                let segments = citationSourceElement.children;

                let add = false;

                for (let segmentPosition = 0; segmentPosition < segments.length; segmentPosition++) {
                    let segmentFullId = segments[segmentPosition].id;
                    let segmentId = -1;

                    if (!(segmentFullId === '')) {
                        let childIdParts = segmentFullId.split('_');
                        segmentId = parseInt(childIdParts[2]);
                    }

                    if (add) {
                        segments[segmentPosition].classList.add('short_quote');

                        if (segmentId === endSegmentId) {
                            break;
                        }
                    } else if (segmentId === startSegmentId) {
                        segments[segmentPosition].classList.add('short_quote');

                        if (segmentId === endSegmentId) {
                            break;
                        }

                        add = true;
                    }
                }
            }
        }
    }

    #clearShortQuoteHighlights() {
        let shortQuoteElements= document.querySelectorAll('.short_quote');
        for (let sqe of shortQuoteElements) {
            sqe.classList.remove('short_quote');
        }
    }

    async #displaySource() {
        const content = await this.repository.loadSourceHtml();
        this.sourceTextContainer.insertAdjacentHTML('afterbegin', content);
        this.showNotQuotedFuzzy(this.repository.isShowNotQuotedFuzzy);

        if (this.repository.isShowShort) {
            this.#highlightShortQuotes();
        }
    }

    async #displayTarget() {
        this.targetTextContainer.innerText = '';
        let fileContent = await this.repository.loadTargetHtml(this.repository.activeTargetText.filename);
        this.targetTextContainer.insertAdjacentHTML('afterbegin', fileContent);
    }

    #prepareSegmentElements() {
        for (let i = 0; i < this.segmentElements.length; i++) {
            this.segmentElements[i].addEventListener('click', this.onSourceSegmentClick, false);
        }
    }

    #displayLinks(citationSourceId) {
        if (citationSourceId != null) {
            let selectedTargetTexts;
            selectedTargetTexts = this.repository.getTargetTexts(citationSourceId);

            let topUlElement = document.createElement('ul');
            topUlElement.setAttribute('class', 'target_link_with_location');
            topUlElement.addEventListener("mouseleave", this.onLinkListMouseLeave, false);

            selectedTargetTexts.sort((a, b) => a.filename.localeCompare(b.filename));

            for (let targetText of selectedTargetTexts) {
                let firstLevelLi = document.createElement('li');
                firstLevelLi.appendChild(document.createTextNode(targetText.filename.replace(/([0-9]+)_([^_]+)_(.+)$/g, '$2, $3 ($1)')));

                let secondLevelUlElement = document.createElement('ul');

                for (let targetLocation of targetText.target_locations) {
                    let targetTextLocationLink = this.repository.getTargetTextLocationLink(targetLocation.my_id);
                    let secondLevelLiElement = document.createElement('li');
                    let id = 'link_' + citationSourceId + '_' + targetText.my_id + '_' + targetLocation.my_id;
                    secondLevelLiElement.setAttribute('id', id);
                    secondLevelLiElement.setAttribute('data-start-segment-id', targetTextLocationLink.source_segment_start_id);
                    secondLevelLiElement.setAttribute('data-end-segment-id', targetTextLocationLink.source_segment_end_id);

                    secondLevelLiElement.appendChild(document.createTextNode(targetLocation.text));
                    secondLevelLiElement.addEventListener("mouseenter", this.onLinkMouseEnter, false);
                    secondLevelLiElement.addEventListener("mouseleave", this.onLinkMouseLeave, false);
                    secondLevelLiElement.addEventListener('click', this.onLinkTargetLocationClick, false);
                    secondLevelUlElement.appendChild(secondLevelLiElement);
                }

                firstLevelLi.appendChild(secondLevelUlElement);
                topUlElement.appendChild(firstLevelLi);
            }

            this.targetLinkContainer.innerText = ''
            this.targetLinkContainer.appendChild(topUlElement);
        } else {
            let selectedTargetTexts = this.repository.getTargetTexts();
            let topUlElement = document.createElement('ul');
            topUlElement.setAttribute('class', 'target_link_without_location');

            selectedTargetTexts.sort((a, b) => a.filename.localeCompare(b.filename));

            for (let targetText of selectedTargetTexts) {
                let firstLevelLi = document.createElement('li');
                let id = 'link_' + targetText.my_id;
                firstLevelLi.setAttribute('id', id);
                //let checkbox = document.createElement('input');
                //checkbox.setAttribute('id', targetText.my_id);
                //checkbox.setAttribute('class', 'checkbox_target_default');
                //checkbox.setAttribute('type', 'checkbox');
                //checkbox.addEventListener('click', onTargetCheckBoxChanged);
                //firstLevelLi.appendChild(checkbox);
                firstLevelLi.appendChild(document.createTextNode(targetText.filename.replace(/([0-9]+)_([^_]+)_(.+)$/g, ' $2, $3 ($1)')));
                firstLevelLi.addEventListener("click", this.onLinkTargetClick, false);
                topUlElement.appendChild(firstLevelLi);
            }

            this.targetLinkContainer.innerText = ''
            this.targetLinkContainer.appendChild(topUlElement);
        }
    }

    #displayStatistics(citationSourceId) {

        if (citationSourceId) {
            let selectedTargetTexts = this.repository.getTargetTexts(citationSourceId);
            let targetTextsCount = selectedTargetTexts.length;
            const citationSource = this.repository.getCitationSource(citationSourceId);
            const totalCitationsCount = citationSource.citationCount;
            const segmentCount = citationSource.segmentCount;

            let generalText = i18next.t('passage_x_citation_by_y_works', {citationCount: totalCitationsCount,
                workCount: targetTextsCount});
            const segmentText = i18next.t('passage_segment_count_x', {segmentCount: segmentCount});
            const positionText = i18next.t('passage_position_x_y', {start: citationSource.source_segments[0].start+1, end: citationSource.source_segments[citationSource.source_segments.length-1].end+1});

            let topUlElement = document.createElement('ul');
            let generalLiElement = document.createElement('li');
            generalLiElement.appendChild(document.createTextNode(i18next.t('information_about_passage')));
            let generalUlElement = document.createElement('ul');
            let generalFirstLiElement = document.createElement('li');
            generalFirstLiElement.appendChild(document.createTextNode(generalText));
            generalFirstLiElement.appendChild(document.createElement('br'));
            generalFirstLiElement.appendChild(document.createTextNode(segmentText));
            generalFirstLiElement.appendChild(document.createElement('br'));
            generalFirstLiElement.appendChild(document.createTextNode(positionText));

            generalUlElement.appendChild(generalFirstLiElement);
            generalLiElement.appendChild(generalUlElement);
            topUlElement.appendChild(generalLiElement);

            this.statisticsContainer.innerText = '';
            this.statisticsContainer.appendChild(topUlElement);
            this.#drawCitationSourceGraph(citationSourceId);
        } else {
            let citationSourcesCount = this.repository.citationSources.size;
            let generalText = i18next.t('x_passages_found', {number: citationSourcesCount});

            let infoUlElement = document.createElement('ul');
            let infoLiElement = document.createElement('li');
            infoLiElement.appendChild(document.createTextNode(i18next.t('information_about_text')));
            let generalUlElement = document.createElement('ul');
            let generalFirstLiElement = document.createElement('li');
            generalFirstLiElement.appendChild(document.createTextNode(generalText));

            generalUlElement.appendChild(generalFirstLiElement);
            infoLiElement.appendChild(generalUlElement);
            infoUlElement.appendChild(infoLiElement);

            const citationSources = Array.from(this.repository.citationSources.values())
            const citationSourcesCopy = citationSources.slice().sort((a, b) => this.repository.countCitations(b.my_id) - this.repository.countCitations(a.my_id));

            let frequentSegmentsContainer = document.createElement('div');
            frequentSegmentsContainer.setAttribute('id', 'statistics_frequent_segments_container');

            let frequentSegmentsUl = document.createElement('ul');
            let linkLiTitleElement = document.createElement('li');
            linkLiTitleElement.appendChild(document.createTextNode(i18next.t('x_most_common_passages', {number: Math.min(10, citationSourcesCopy.length)})));
            frequentSegmentsUl.appendChild(linkLiTitleElement);

            let linkUlElement = document.createElement('ul');

            for (let i = 0; i < 10 && i < citationSourcesCopy.length; i++) {
                let citationSource = citationSourcesCopy[i];
                let text = citationSource.text;

                let linkFirstLiElement = document.createElement('li');
                linkFirstLiElement.setAttribute('id', 'frequentCitationSource_' + citationSource.my_id);
                linkFirstLiElement.addEventListener("click", this.onImportantCitationSourceLinkClick, false);
                linkFirstLiElement.appendChild(document.createTextNode(text));
                linkUlElement.appendChild(linkFirstLiElement);
            }

            linkLiTitleElement.appendChild(linkUlElement);
            frequentSegmentsContainer.appendChild(frequentSegmentsUl);

            this.statisticsContainer.innerText = '';
            this.statisticsContainer.appendChild(infoUlElement);
            this.statisticsContainer.appendChild(frequentSegmentsContainer);
        }
    }

    #drawCitationSourceGraph(citationSourceId) {
        let xValues = [];
        let yValues = [];
        let widthValues = [];
        let hoverTexts = [];
        let ids = [];

        const citationSource = this.repository.getCitationSource(citationSourceId);

        for (let segment of citationSource.source_segments) {
            const start = segment.start;
            const end = segment. end;
            const length = end - start
            const mid = start + (length / 2)
            const frequency = segment.frequency;

            xValues.push(mid);
            yValues.push(frequency);
            widthValues.push(length);
            hoverTexts.push(i18next.t('segment_graph_hover_label', {number: frequency}));

            const id = `sourceSegment_${citationSourceId}_${segment.my_id}`;
            ids.push(id);
        }

        const data = [
            {
                x: xValues,
                y: yValues,
                width: widthValues,
                type: 'bar',
                marker: {
                    color: 'rgb(16,187,101)'
                },
                hoverinfo: "text",
                text: hoverTexts,
                textposition: 'none'
            }
        ];

        const layout = {
            title: i18next.t('segment_graph_title'),
            autosize: true,
            xaxis: {
                title: {
                    text: i18next.t('segment_graph_x_axis_title'),
                    standoff: 10
                },
                showgrid: false,
                zeroline: true,
                mirror: true,
                zerolinewidth: 1,
                zerolinecolor: '#969696',
                linewidth: 1,
                showspikes: true,
                spikecolor: "green",
                spikethickness: 1,
                spikemode: "across"
            },
            yaxis: {
                title: {
                    text: i18next.t('segment_graph_y_axis_title'),
                    standoff: 10
                },
                dtick: 10,
                zeroline: true,
                mirror: true,
                showgrid: true,
                zerolinewidth: 1,
                zerolinecolor: '#969696',
                linewidth: 1
            },
            margin: {
                l: 45,
                r: 10,
                b: 90,
                t: 30,
                pad: 0
            }
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        let graphContainerElement = document.createElement('div')
        graphContainerElement.setAttribute('id', 'statistics_frequent_segments_container');

        let graphElement = document.createElement('div')
        graphElement.setAttribute('id', 'source_segment_graph');

        graphContainerElement.appendChild(graphElement);
        this.statisticsContainer.appendChild(graphContainerElement);

        Plotly.newPlot(graphElement, data, layout, config);

        graphElement.on('plotly_hover', (data) => {
            if (data.points.length > 0) {
                const id = ids[data.points[0].pointIndex];
                const sourceSegmentElement = document.getElementById(id);
                sourceSegmentElement.classList.add('source_segment_graph_highlight');
            }
        });

        graphElement.on('plotly_unhover', () => {
            this.#clearSourceSegmentGraphHighlight();
        });
    }

    #loadPageMap(invertPassages) {
        let styles;

        if (invertPassages) {
            const rgb = 'rgba(0,0,0,0.005)';

            styles = {
                '.text_standard.inverted': 'rgba(0,0,0,0.6)',
                '.source_segment_background_o10': rgb,
                '.source_segment_background_o9': rgb,
                '.source_segment_background_o8': rgb,
                '.source_segment_background_o7': rgb,
                '.source_segment_background_o6': rgb,
                '.source_segment_background_o5': rgb,
                '.source_segment_background_o4': rgb,
                '.source_segment_background_o3': rgb,
                '.source_segment_background_o2': rgb,
                '.source_segment_background_o1': rgb
            };
        } else {
            styles = {
                '.source_segment_background_o10': 'rgba(0,0,0,0.60)',
                '.source_segment_background_o9': 'rgba(0,0,0,0.50)',
                '.source_segment_background_o8': 'rgba(0,0,0,0.45)',
                '.source_segment_background_o7': 'rgba(0,0,0,0.40)',
                '.source_segment_background_o6': 'rgba(0,0,0,0.35)',
                '.source_segment_background_o5': 'rgba(0,0,0,0.30)',
                '.source_segment_background_o4': 'rgba(0,0,0,0.25)',
                '.source_segment_background_o3': 'rgba(0,0,0,0.20)',
                '.source_segment_background_o2': 'rgba(0,0,0,0.15)',
                '.source_segment_background_o1': 'rgba(0,0,0,0.10)'
            };
        }

        let mapElement = document.querySelector('#map');

        const myPagemap = new Pagemap(mapElement,{
            viewport: this.sourceTextContainer,
            styles: styles,
            markersLeft: {
                '.filter_highlight': {
                    markerSize: 10,
                    fillColor: 'rgba(243,152,61,1.0)',
                    strokeWidth: 20,
                    strokeColor: 'rgba(0,0,0,0.8)'
                }
            },
            back: 'rgba(0,0,0,0.02)',
            dragStrokeColor: 'rgba(0,0,0,0.5)',
            dragStrokeWidth: 70
        });

        myPagemap.init();

        let width = mapElement.width;
        let mapContainerElement = document.getElementById('map_container');
        mapContainerElement.style.flexBasis = width + 16 + 'px';
    }

    #updatePassageFilterData() {
        for (let citationSource of this.repository.citationSources.values()) {
            const citationCount = this.repository.countCitations(citationSource.my_id);
            const segmentCount = citationSource.source_segments.length;
            this.repository.updateFilterData(citationSource.my_id, citationCount, segmentCount);
        }
    }

    #highlightPassagesByFilter() {
        const elements = document.querySelectorAll(".citation_source_container");

        elements.forEach((elem) => {
            elem.classList.remove('filter_highlight')
        });

        if (this.repository.isFilterEnabled) {
            const minCitationCount = this.repository.minCitationCount;
            const maxCitationCount = this.repository.maxCitationCount;
            const minSegmentCount = this.repository.minSegmentCount;
            const maxSegmentCount = this.repository.maxSegmentCount;

            for (let citationSource of this.repository.citationSources.values()) {
                if (minCitationCount <= citationSource.citationCount && citationSource.citationCount <= maxCitationCount) {
                    if (minSegmentCount <= citationSource.segmentCount && citationSource.segmentCount <= maxSegmentCount) {
                        const sourceElem = document.getElementById(citationSource.my_id);
                        sourceElem.classList.add('filter_highlight');
                    }
                }
            }
        }
    }

    #invertPassagesInSource(inverted) {
        let textStandardList = document.querySelectorAll('.text_standard');

        let newClass;
        if (this.repository.isShowNotQuotedFuzzy) {
            newClass = 'text_standard';
        } else {
            newClass = 'text_standard clear';
        }

        textStandardList.forEach((textStandard) => {
            if (inverted) {
                const innerText = textStandard.textContent.trim();
                if (innerText.length > 0) {
                    textStandard.setAttribute('class', 'text_standard inverted');
                }
            } else {
                textStandard.setAttribute('class', newClass);
            }
        });

        const elements = document.querySelectorAll(".source_segment");

        elements.forEach((elem) => {
            if (inverted) {
                elem.classList.add('inverted')
            } else {
                elem.classList.remove('inverted');
            }
        });
    }

    showAllCitations(showAll) {
        this.#clearSourceSegmentHighlight();
        this.#clearTargetLocationHighlight();
        this.#clearTargetLocationSelection();

        if (this.repository.activeTargetText !== null) {
            if (showAll) {
                if (this.currentSelectedCitationSourceElement) {
                    this.#highlightAllSourceSegments([this.repository.activeTargetText.my_id],
                        this.currentSelectedCitationSourceElement.id);
                } else {
                    this.#highlightAllSourceSegments([this.repository.activeTargetText.my_id], null);
                }
            }
            this.#highlightTargetLocation();
        }
    }

    showShortCitations(show) {
        if (show && this.repository.activeTargetText === null) {
            this.#highlightShortQuotes();
        } else {
            this.#clearShortQuoteHighlights();
        }
    }

    showNotQuotedFuzzy(showFuzzy) {
        let newKlass;

        if (showFuzzy) {
            newKlass = 'text_standard';
        } else {
            newKlass = 'text_standard clear';
        }

        let textStandardList = document.querySelectorAll('.text_standard');

        textStandardList.forEach((textStandard) => {
            textStandard.setAttribute('class', newKlass);
        });
    }

    updatedFilter() {
        this.#highlightPassagesByFilter();
        this.#loadPageMap(this.repository.isInvertPassageHighlight);
    }

    updatePassageHighlight(id) {
        this.#clearPassageGraphHighlight();
        if (id) {
            const sourceElement = document.getElementById(id);
            sourceElement.classList.add('passage_graph_highlight');
            this.#scrollToChildOfContainer(this.sourceTextContainer, sourceElement);
        }
    }

    invertPassages(inverted) {
        this.#invertPassagesInSource(this.repository.isInvertPassageHighlight);
        this.#loadPageMap(inverted);
    }

    async display() {
        await this.#displaySource();
        this.#prepareSegmentElements();
        this.#displayLinks(null);
        this.#displayStatistics(null);
        this.#updatePassageFilterData();
        this.#highlightPassagesByFilter();
        this.#loadPageMap(this.repository.isInvertPassageHighlight);
        this.#invertPassagesInSource(this.repository.isInvertPassageHighlight);
    }

    async reset() {
        this.#clearSourceSegmentHighlight();
        this.#clearSelectedSourceSegmentHighlight();
        this.repository.clearSelectedTargetIds();
        this.currentSelectedLinkElement = null;
        this.currentSelectedCitationSourceElement = null;
        this.repository.activeTargetText = null;
        this.#removeCitationSourceSelection();
        if (this.repository.isShowShort) {
            this.#highlightShortQuotes();
        }
        this.targetTextContainer.innerText = '';
        this.#displayLinks(null);
        this.#displayStatistics(null);
        this.#scrollToChildOfContainer(this.sourceTextContainer, null);
    }
}

export { WorkScreen }