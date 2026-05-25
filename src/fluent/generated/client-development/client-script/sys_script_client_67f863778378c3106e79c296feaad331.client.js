function onChange(control, oldValue, newValue, isLoading, isTemplate) {
    if (isLoading || isTemplate || newValue === oldValue) {
        return;
    }
  //  console.log('Incident state changed to: ' + newValue);

function triggerFormatterStateChange(retryCount) {
        retryCount = retryCount || 0;

        if (typeof AISummaryFormatter !== 'undefined' &&
            AISummaryFormatter &&
            typeof AISummaryFormatter.handleStateChange === 'function') {
            AISummaryFormatter.handleStateChange();
            return;
        }

        if (retryCount < 15) {
            setTimeout(function() {
                triggerFormatterStateChange(retryCount + 1);
            }, 250);
        }
    }

    triggerFormatterStateChange(0);
}