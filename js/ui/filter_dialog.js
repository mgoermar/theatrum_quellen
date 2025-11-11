class FilterDialog {
    constructor() {
        this.chbxFilterEnabled = document.getElementById('chbx_filter_enabled');
        this.inputCitationCount = document.getElementById('input_citation_count');
        this.inputSegmentCount = document.getElementById('input_segment_count');
        this.btnFilterSave = document.getElementById('btn_filter_save');

        const onSaveClick = () => {
            this.saveClickListener?.(this.chbxFilterEnabled.checked, this.inputCitationCount.selectedMin,
                this.inputCitationCount.selectedMax, this.inputSegmentCount.selectedMin, this.inputSegmentCount.selectedMax);
        };

        this.btnFilterSave.addEventListener('click', onSaveClick,false);

        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
        const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl)
        })
    }

    populate(chbxFilterEnabled, minCitationsMaxValue, maxCitationsMaxValue, minSegmentCountMaxValue,
             maxSegmentCountMaxValue, minCitationSelectedValue, maxCitationSelectedValue, minSegmentCountSelectedValue,
             maxSegmentCountSelectedValue) {

        this.chbxFilterEnabled.checked = chbxFilterEnabled;

        this.inputCitationCount.minRange = 2;
        this.inputCitationCount.maxRange = maxCitationsMaxValue;

        this.inputSegmentCount.minRange = 2;
        this.inputSegmentCount.maxRange = maxSegmentCountMaxValue;

        this.inputCitationCount.selectedMin = minCitationSelectedValue;
        this.inputCitationCount.selectedMax = maxCitationSelectedValue;

        this.inputSegmentCount.selectedMin = minSegmentCountSelectedValue;
        this.inputSegmentCount.selectedMax = maxSegmentCountSelectedValue;

        this.inputCitationCount.init();
        this.inputSegmentCount.init();
    }

    setSaveCallback(listener) {
        this.saveClickListener = listener;
    }
}

export {FilterDialog};