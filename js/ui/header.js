class Header {

    constructor() {
        this.titleElement = document.querySelector("header > h1");
        this.navigationButton = document.getElementById('navigation_toggle');
        this.settingsButton = document.getElementById('img_settings');
        this.filterButton = document.getElementById('img_filter');
        this.passageChartButton = document.getElementById('img_passage_chart');

        this.onTitleClick = () => {
            this.titleClickListener?.();
        };

        this.onNavigationButtonClick = () => {
            this.navigationClickListener?.();
        };

        this.onSettingsButtonClick = () => {
            this.settingsClickListener?.();
        };

        this.onFilterButtonClick = () => {
            this.filterClickListener?.();
        };

        this.onPassageChartButtonClick = () => {
            this.passageChartClickListener?.();
        };

        this.titleElement.addEventListener('click', this.onTitleClick,false);
        this.navigationButton.addEventListener('click', this.onNavigationButtonClick, false);
        this.settingsButton.addEventListener('click', this.onSettingsButtonClick, false);
        this.filterButton.addEventListener('click', this.onFilterButtonClick, false);
        this.passageChartButton.addEventListener('click', this.onPassageChartButtonClick, false);
    }

    setTitleCallback(listener) {
        this.titleClickListener = listener;
    }

    setNavigationCallback(listener) {
        this.navigationClickListener = listener;
    }

    setSettingsCallback(listener) {
        this.settingsClickListener = listener;
    }

    setFilterCallback(listener) {
        this.filterClickListener = listener;
    }

    setPassageChartCallback(listener) {
        this.passageChartClickListener = listener;
    }

    setTitle(title) {
        this.titleElement.innerText = title;
    }

    showFilterButton(show) {
        if (show) {
            this.filterButton.style.visibility = "visible";
        } else {
            this.filterButton.style.visibility = "hidden";
        }
    }

    showPassageChartButton(show) {
        if (show) {
            this.passageChartButton.style.visibility = "visible";
        } else {
            this.passageChartButton.style.visibility = "hidden";
        }
    }
}

export {Header}
