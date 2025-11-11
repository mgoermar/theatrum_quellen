import {Header} from "./ui/header.js";
import {NavigationMenu} from "./ui/navigation_menu.js";
import {HomeScreen} from "./ui/home_screen.js";
import {WorkScreen} from "./ui/work_screen.js";
import {Repository} from "./repository/repository.js";
import {SettingsMenu} from "./ui/settings_menu.js";
import {DeviceInfoDialog} from "./ui/device_info_dialog.js";
import {FilterDialog} from "./ui/filter_dialog.js"
import {PassageGraphFragment} from "./ui/passage_graph_fragment.js";

const headTitleElement = document.querySelector("head > title");
const navigationElement = document.getElementById('navigation');
const settingsElement = document.getElementById('settings');
const deviceInfoDialogContainerElement = document.getElementById('device_info_container');
const filterDialogContainerElement = document.getElementById('filter_dialog_container');

let repository = null;
let activeScreen = null;

async function initLocalization(lang) {

    let en = await repository.loadJson('locales/en.json');
    let de = await repository.loadJson('locales/de.json');

    await i18next.init({
        lng: lang,
        fallbackLng : "en",
        debug: false,
        initImmediate: false,
        resources: {
            "en": {
                "translation": en
            },
            "de": {
                "translation": de
            }
        }
    });
}

function localizeHtml() {
    const elements = document.getElementsByClassName("i18next");
    for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        const i18nextAttr = element.getAttribute("data-i18n");

        if (element.hasAttribute('data-bs-toggle')) {
            element.setAttribute('data-bs-original-title', i18next.t(i18nextAttr));
        } else {
            element.innerHTML = i18next.t(i18nextAttr);
        }
    }
}

function hideScrollbars(hide) {
    let elem1 = document.getElementById('source_container');
    let elem2 = document.getElementById('target_text_container');
    let elem3 = document.getElementById('target_link_container');
    let elem4 = document.getElementById('statistics_frequent_segments_container');

    if (hide) {
        elem1.setAttribute('no-scrollbar', '');
        elem2.setAttribute('no-scrollbar', '');
        elem3.setAttribute('no-scrollbar', '');
        if (elem4) {
            elem4.setAttribute('no-scrollbar', '');
        }
    } else {
        elem1.removeAttribute('no-scrollbar');
        elem2.removeAttribute('no-scrollbar');
        elem3.removeAttribute('no-scrollbar');
        if (elem4) {
            elem4.removeAttribute('no-scrollbar');
        }
    }

    elem1.style.overflow = 'hidden';
    elem2.style.overflow = 'hidden';
    elem3.style.overflow = 'hidden';
    if (elem4) {
        elem4.style.overflow = 'hidden';
    }
    setTimeout(function() {
        elem1.style.overflowY = 'scroll';
        elem2.style.overflowY = 'scroll';
        elem3.style.overflowY = 'scroll';
        if (elem4) {
            elem4.style.overflowY = 'scroll';
        }
    }, 100);
}

function resetFilter() {
    repository.isFilterEnabled = false;
    repository.minCitationCount = 2;
    repository.maxCitationCount = -1
    repository.minSegmentCount = 2
    repository.maxSegmentCount = -1
}

window.onload = async function () {
    repository = new Repository();
    await repository.init();

    headTitleElement.innerText = repository.websiteTitle;

    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);

    let lang = 'de'

    if (urlParams.has('lang')) {
        lang = urlParams.get('lang');

        if (lang !== 'en') {
            lang = 'de'
        }
    }

    await initLocalization(lang);

    const filterDialog = new FilterDialog();
    const filterDialogElem = new bootstrap.Modal(filterDialogContainerElement);
    const passageGraphFragment = new PassageGraphFragment(repository);

    const header = new Header();
    header.setNavigationCallback(() => {
        let bsNavigation = new bootstrap.Offcanvas(navigationElement);
        bsNavigation.toggle();
    });

    header.setTitleCallback(() => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.reset();
        }
    });

    header.setSettingsCallback(() => {
        let bsSettings = new bootstrap.Offcanvas(settingsElement);
        bsSettings.toggle();
    });

    header.setFilterCallback(() => {
        const chbxEnabled = repository.isFilterEnabled;
        const citationSources = Array.from(repository.citationSources.values())
        const minCitationsMaxValue = Math.max(...citationSources.map(o => o.citationCount), 0);
        const minCitationSelectedValue = repository.minCitationCount;
        const maxCitationsMaxValue = minCitationsMaxValue;
        let maxCitationsSelectedValue = repository.maxCitationCount;

        const minSegmentCountMaxValue = Math.max(...citationSources.map(o => o.source_segments.length), 0);
        const minSegmentCountSelectedValue = repository.minSegmentCount;
        const maxSegmentCountMaxValue = minSegmentCountMaxValue;
        let maxSegmentCountSelectedValue = repository.maxSegmentCount;

        if (maxCitationsSelectedValue === -1) {
            maxCitationsSelectedValue = maxCitationsMaxValue;
        }

        if (maxSegmentCountSelectedValue === -1) {
            maxSegmentCountSelectedValue = maxSegmentCountMaxValue;
        }

        filterDialog.populate(chbxEnabled, minCitationsMaxValue, maxCitationsMaxValue, minSegmentCountMaxValue,
            maxSegmentCountMaxValue, minCitationSelectedValue, maxCitationsSelectedValue, minSegmentCountSelectedValue,
            maxSegmentCountSelectedValue);

        filterDialogElem.show();
    });

    header.setPassageChartCallback(() => {
        passageGraphFragment.populate();
        passageGraphFragment.show();
    });

    filterDialog.setSaveCallback((chbxEnabled, minCitationCount, maxCitationCount, minSegmentCount, maxSegmentCount) => {
        filterDialogElem.hide();
        repository.isFilterEnabled = chbxEnabled;
        repository.minCitationCount = minCitationCount;
        repository.maxCitationCount = maxCitationCount;
        repository.minSegmentCount = minSegmentCount;
        repository.maxSegmentCount = maxSegmentCount;

        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.updatedFilter();
        }
    });

    passageGraphFragment.setClickCallback((id) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.updatePassageHighlight(id);
        }
    });

    passageGraphFragment.setCloseCallback(() => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.updatePassageHighlight();
        }
    });

    if (urlParams.has('work')) {
        const selectedCollection = urlParams.get('work');
        await repository.loadWorkData(selectedCollection)
        let info = await repository.loadCollectionInfo(selectedCollection);
        header.setTitle(info.author + ': '  + info.title);
        resetFilter();
        activeScreen = new WorkScreen(repository);
        await activeScreen.display();
        header.showFilterButton(true);
        header.showPassageChartButton(true);
    } else {
        header.setTitle(repository.websiteTitle);
        activeScreen = new HomeScreen(repository);
        await activeScreen.show();
        header.showFilterButton(false);
        header.showPassageChartButton(false);
    }

    const navigationMenu = new NavigationMenu(repository);
    await navigationMenu.populateMenu();

    const settingsMenu = new SettingsMenu(repository);
    settingsMenu.setShowAllToggleCallback((checked) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.showAllCitations(checked);
        }
    });

    settingsMenu.setShowShortToggleCallback((checked) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.showShortCitations(checked);
        }
    });

    settingsMenu.setShowNotQuotedFuzzyToggleCallback((checked) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.showNotQuotedFuzzy(checked);
        }
    });

    settingsMenu.setHideScrollbarsToggleCallback((checked) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            hideScrollbars(checked);
        }
    });

    settingsMenu.setInvertPassageHighlightToggleCallback((checked) => {
        if (activeScreen && activeScreen instanceof WorkScreen) {
            activeScreen.invertPassages(checked)
        }
    });

    if (activeScreen && activeScreen instanceof WorkScreen && repository.isHideScrollbars) {
        hideScrollbars(true);
    }

    localizeHtml();

    if (window.matchMedia('(max-width: 800px)').matches) {
        const title = i18next.t('device_info_title');
        const content = i18next.t('device_info_text');

        const deviceInfoDialog = new DeviceInfoDialog();
        deviceInfoDialog.populate(title, content);

        let dialog = new bootstrap.Modal(deviceInfoDialogContainerElement);
        dialog.show();
    }
};
