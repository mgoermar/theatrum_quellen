class PassageGraphFragment {
    constructor(repository) {
        this.repository = repository;
        this.passageGraphBody = document.getElementById('offcanvas_passage_graph_body');

        const offcanvasPassageGraphContainer = document.getElementById('offcanvas_passage_graph');
        this.offcanvas = new bootstrap.Offcanvas(offcanvasPassageGraphContainer);

        offcanvasPassageGraphContainer.addEventListener('hidden.bs.offcanvas', event => {
            this.closeListener?.();
        });
    }

    #drawGraph() {
        let xValues = [];
        let yValues = [];
        let hoverTexts = [];
        let ids = [];

        for (let citationSource of this.repository.citationSources.values()) {
            const citationCount = this.repository.countCitations(citationSource.my_id);
            const segmentCount = citationSource.source_segments.length;

            xValues.push(citationCount);
            yValues.push(segmentCount);
            hoverTexts.push(`(${citationCount}, ${segmentCount}) ${citationSource.text}`);
            const id = citationSource.my_id;
            ids.push(id);
        }

        const xMax = Math.max(...xValues);
        const yMax = Math.max(...yValues);
        const diagonalMax = Math.max(xMax, yMax);

        const data = [
            {
                x: xValues,
                y: yValues,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    color: 'rgb(16,187,101)',
                    size: 8
                },
                hoverinfo: "text",
                text: hoverTexts,
                textposition: 'none'
            }
        ];

        const layout = {
            title: i18next.t('passage_graph_title'),
            autosize: true,
            xaxis: {
                title: {
                    text: i18next.t('passage_graph_x_axis_title'),
                    standoff: 10
                },
                showgrid: true,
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
                    text: i18next.t('passage_graph_y_axis_title'),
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
            shapes: [
                {
                    type: 'line',
                    xref: 'x',
                    yref: 'y',
                    layer: 'below',
                    x0: 0,
                    y0: 0,
                    x1: diagonalMax,
                    y1: diagonalMax,
                    line: {
                        color: 'rgb(120,120,120)',
                        width: 1
                    }
                }
            ],
            margin: {
                l: 45,
                r: 10,
                b: 40,
                t: 30,
                pad: 0
            }
        };

        const config = {
            displayModeBar: true,
            responsive: true,
            modeBarButtonsToRemove: ['zoom2d', 'toImage', 'select2d', 'lasso2d', 'resetScale2d', 'sendDataToCloud'],
            displaylogo: false
        };

        let graphElement = document.createElement('div')
        graphElement.setAttribute('id', 'passage_graph');

        this.passageGraphBody.innerText = '';
        this.passageGraphBody.appendChild(graphElement);

        Plotly.newPlot(graphElement, data, layout, config);

        graphElement.on('plotly_click', (data) => {
            if (data.points.length > 0) {
                const id = ids[data.points[0].pointIndex];
                this.clickListener?.(id);
            }
        });
    }

    show() {
        this.offcanvas.show();
    }

    populate() {
        this.#drawGraph();
    }

    setClickCallback(listener) {
        this.clickListener = listener;
    }

    setCloseCallback(listener) {
        this.closeListener = listener;
    }

}
export {PassageGraphFragment};