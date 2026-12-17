package uk.co.bammgroundworks.nfcshare

/**
 * Shared card identity — same URL/token pattern as the live web BusinessCard.
 */
object BammCard {
    const val BASE_URL = "/BusinessCard/"
    const val ORG = "Bamm Groundworks"
    const val EMAIL = ""
    const val PHONE = ""
    const val WEBSITE = "/"
    const val NOTE = "Driveways, fencing, patios, landscaping, drainage, foundations."

    enum class Mode(val key: String, val label: String) {
        TAP_N_SHARE("tap_n_share", "Tap n Share"),
        TAP_N_SAVE("tap_n_save", "Tap n Save"),
        TAP_N_SWAP("tap_n_swap", "Tap n Swap");

        companion object {
            fun fromKey(key: String?): Mode =
                entries.firstOrNull { it.key == key } ?: TAP_N_SHARE
        }
    }

    fun liveUrl(cardId: String, nfcToken: String, mode: Mode): String {
        return BASE_URL.trimEnd('/') + "/" +
            "?card=${cardId}&token=${nfcToken}&live=true&nfc=${mode.key}"
    }

    fun vcard(): String = """
        BEGIN:VCARD
        VERSION:3.0
        FN:$ORG
        ORG:$ORG
        TEL;TYPE=CELL:$PHONE
        EMAIL;TYPE=INTERNET:$EMAIL
        URL:$WEBSITE
        NOTE:$NOTE
        END:VCARD
    """.trimIndent().replace("\n", "\r\n")
}
