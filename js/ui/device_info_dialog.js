class DeviceInfoDialog {
    constructor() {
        this.deviceInfoDialogTitle = document.getElementById('device_info_title');
        this.deviceInfoDialogContent = document.getElementById('device_info_content');
    }

    populate(title, content) {
        this.deviceInfoDialogTitle.innerText = title;
        this.deviceInfoDialogContent.innerHTML = content;
    }
}

export {DeviceInfoDialog};