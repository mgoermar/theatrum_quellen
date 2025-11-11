class SettingsMenu {

    constructor(repository) {
        this.repository = repository;
        this.showAllToggle = document.getElementById('settings_show_all_check_box');
        this.showShortToggle = document.getElementById('settings_show_short_check_box');
        this.showNotQuotedFuzzyToggle = document.getElementById('settings_show_not_quoted_fuzzy_check_box');
        this.hideScrollbarsToggle = document.getElementById('settings_hide_scrollbars_check_box');
        this.invertPassageHighlightToggle = document.getElementById('settings_chbx_invert_passage_highlight');

        let onShowAllToggleChange = (event) => {
            this.repository.isShowAll = event.target.checked;
            this.showAllToggleListener?.(event.target.checked);
        };

        let onShowShortToggleChange = (event) => {
            this.repository.isShowShort = event.target.checked;
            this.showShortToggleListener?.(event.target.checked);
        };

        let onShowNotQuotedFuzzyChange = (event) => {
            this.repository.isShowNotQuotedFuzzy = event.target.checked;
            this.showNotQuotedFuzzyListener?.(event.target.checked);
        };

        let onHideScrollbarsChange = (event) => {
            this.repository.isHideScrollbars = event.target.checked;
            this.hideScrollbarsListener?.(event.target.checked);
        };

        let invertPassageHighlightChange = (event) => {
            this.repository.isInvertPassageHighlight = event.target.checked;
            this.invertPassageHighlightListener?.(event.target.checked);
            this.enabledShowNotQuotedFuzzyToggle(!event.target.checked);
        };

        this.showAllToggle.addEventListener('change', onShowAllToggleChange);
        this.showShortToggle.addEventListener('change', onShowShortToggleChange);
        this.showNotQuotedFuzzyToggle.addEventListener('change', onShowNotQuotedFuzzyChange);
        this.hideScrollbarsToggle.addEventListener('change', onHideScrollbarsChange);
        this.invertPassageHighlightToggle.addEventListener('change', invertPassageHighlightChange);
        this.loadSettings();
    }

    loadSettings() {
        this.showAllToggle.checked = this.repository.isShowAll;
        this.showShortToggle.checked = this.repository.isShowShort;
        this.showNotQuotedFuzzyToggle.checked = this.repository.isShowNotQuotedFuzzy;
        this.hideScrollbarsToggle.checked = this.repository.isHideScrollbars;
        this.invertPassageHighlightToggle.checked = this.repository.isInvertPassageHighlight;

        this.enabledShowNotQuotedFuzzyToggle(!this.repository.isInvertPassageHighlight);
    }

    enabledShowNotQuotedFuzzyToggle(enabled) {
        this.showNotQuotedFuzzyToggle.disabled = !enabled;
    }

    setShowAllToggleCallback(listener) {
        this.showAllToggleListener = listener;
    }

    setShowShortToggleCallback(listener) {
        this.showShortToggleListener = listener;
    }

    setShowNotQuotedFuzzyToggleCallback(listener) {
        this.showNotQuotedFuzzyListener = listener;
    }

    setHideScrollbarsToggleCallback(listener) {
        this.hideScrollbarsListener = listener;
    }

    setInvertPassageHighlightToggleCallback(listener) {
        this.invertPassageHighlightListener = listener;
    }
}

export { SettingsMenu }
