package com.secretwars.countdown

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.widget.RemoteViews
import java.time.LocalDate
import java.time.temporal.ChronoUnit

class CountdownWidget : AppWidgetProvider() {

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        for (id in ids) manager.updateAppWidget(id, build(context))
    }

    private fun build(context: Context): RemoteViews {
        val today = LocalDate.now()
        val days = ChronoUnit.DAYS.between(today, RELEASE)
        val views = RemoteViews(context.packageName, R.layout.widget)
        if (days > 0) {
            views.setTextViewText(R.id.days, days.toString())
            views.setTextViewText(R.id.unit, if (days == 1L) "day left" else "days left")
        } else {
            views.setTextViewText(R.id.days, "Out now")
            views.setTextViewText(R.id.unit, "Secret Wars is out")
        }
        views.setTextViewText(R.id.weeks, maxOf(days, 0L).div(7).toString())
        views.setTextViewText(R.id.months, maxOf(ChronoUnit.MONTHS.between(today, RELEASE), 0L).toString())
        return views
    }

    companion object {
        // Secret Wars opens 17 Dec 2027.
        val RELEASE: LocalDate = LocalDate.of(2027, 12, 17)
    }
}
