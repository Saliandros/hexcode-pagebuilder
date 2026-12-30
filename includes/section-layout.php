<?php

if (! defined('ABSPATH')) {
    exit;
}

// Klik på Gem → useSaveLayout sender action=hexcode_save_layout.
// WordPress bruger navnet til at finde funktionen herunder.
add_action('wp_ajax_hexcode_save_layout', 'hexcode_save_layout');

function hexcode_save_layout()
{
    if ('POST' !== ($_SERVER['REQUEST_METHOD'] ?? '')) {
        wp_send_json_error(array('message' => 'Gemning kræver en POST-forespørgsel.'), 405);
    }

    $page_id = filter_input(INPUT_POST, 'post_id', FILTER_VALIDATE_INT);
    $page = $page_id > 0 ? get_post($page_id) : null;

    if (! $page || 'page' !== $page->post_type || 'trash' === $page->post_status) {
        wp_send_json_error(array('message' => 'Siden findes ikke.'), 404);
    }

    // Gem en side → tjek, at noncen passer til handlingen og sidens ID.
    // Tjek også brugerens rettigheder. En gyldig nonce giver ikke i sig selv adgang til at redigere.
    $nonce = filter_input(INPUT_POST, 'nonce');
    if (! is_string($nonce) || ! wp_verify_nonce($nonce, 'hexcode_save_layout_' . $page_id)
        || ! current_user_can('edit_post', $page_id)) {
        wp_send_json_error(array('message' => 'Gemning blev afvist. Genindlæs editoren, og prøv igen.'), 403);
    }

    $json = isset($_POST['sections']) && is_string($_POST['sections'])
        ? wp_unslash($_POST['sections'])
        : '';
    $sections = strlen($json) <= 1024 * 1024 && '[' === substr(ltrim($json), 0, 1)
        ? hexcode_validate_sections(json_decode($json, true, 16))
        : null;

    if (null === $sections) {
        wp_send_json_error(array('message' => 'Layoutet indeholder ugyldige sektionsdata.'), 400);
    }

    // Klik på Gem uden ændringer → WordPress kan svare false, selv om layoutet allerede er gemt.
    // Sammenlign med databasen, før vi viser en fejl.
    if (false === update_post_meta($page_id, '_hexcode_sections', wp_slash($sections))
        && get_post_meta($page_id, '_hexcode_sections', true) !== $sections) {
        wp_send_json_error(array('message' => 'WordPress kunne ikke gemme layoutet. Prøv igen.'), 500);
    }

    wp_send_json_success();
}

// Byg en kontrolleret liste med de felter, editoren og den offentlige side bruger.
function hexcode_validate_sections($input)
{
    if (! is_array($input) || array_values($input) !== $input) {
        return null;
    }

    $sections = array();
    $seen_ids = array();

    foreach ($input as $section) {
        if (! is_array($section)) {
            return null;
        }

        $id = $section['id'] ?? null;
        $parent_id = $section['parentId'] ?? null;
        $type = $section['type'] ?? 'section';

        // Gem et kort → rammen skal stå før billedet, teksten og knappen.
        // Vi accepterer kun parentId fra en sektion, vi allerede har læst, så ingen kan pege tilbage på sig selv.
        if (! is_string($id) || ! preg_match('/\A[a-f0-9-]{36}\z/i', $id) || isset($seen_ids[$id])
            || ! in_array($type, array('section', 'text', 'image', 'link', 'button'), true)
            || (null !== $parent_id && (
                ! is_string($parent_id) || ! isset($seen_ids[$parent_id])
                || 'section' !== $seen_ids[$parent_id]
            ))) {
            return null;
        }

        if ('link' === $type || 'button' === $type) {
            $layout = hexcode_validate_link_or_button($section);
            if (null === $parent_id || null === $layout) {
                return null;
            }
            $seen_ids[$id] = $type;
            $sections[] = $layout;
            continue;
        }

        if ('image' === $type) {
            $attachment_id = $section['attachmentId'] ?? null;
            // En tom billedplads kan gemmes, før brugeren vælger en fil.
            if (null === $parent_id || (null !== $attachment_id && (
                ! is_int($attachment_id) || $attachment_id < 1
                || ! wp_attachment_is_image($attachment_id)
                || ! current_user_can('read_post', $attachment_id)
            ))) {
                return null;
            }
            $layout = array('id' => $id, 'parentId' => $parent_id, 'type' => $type, 'attachmentId' => $attachment_id);
            $layout['align'] = $section['align'] ?? 'left';
            if (! in_array($layout['align'], array('left', 'center', 'right'), true)) {
                return null;
            }
            // Slet alt-teksten → gem den tomme tekst, hvis billedet kun er til pynt.
            // Vælg mediebibliotekets tekst → udelad feltet, så WordPress kan hente teksten fra billedet.
            if (isset($section['alt'])) {
                if (! is_string($section['alt'])) {
                    return null;
                }
                $layout['alt'] = $section['alt'];
            }
            foreach (array('width', 'height', 'radius') as $key) {
                $value = $section[$key] ?? null;
                if (null === $value) {
                    continue;
                }
                if (! is_int($value) || $value < ('radius' === $key ? 0 : 1) || $value > 9007199254740991) {
                    return null;
                }
                $layout[$key] = $value;
            }
            $sections[] = $layout;
            $seen_ids[$id] = $type;
            continue;
        }

        if ('text' === $type) {
            $tag = $section['tag'] ?? null;
            $text = $section['text'] ?? null;
            if (! is_string($tag) || ! in_array($tag, array('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p'), true)
                || ! is_string($text)) {
                return null;
            }

            $layout = array('id' => $id, 'parentId' => $parent_id, 'type' => $type, 'tag' => $tag, 'text' => $text);
            $seen_ids[$id] = $type;
            $sections[] = $layout;
            continue;
        }

        if (! is_bool($section['fullWidth'] ?? null)) {
            return null;
        }

        $layout = array('id' => $id, 'parentId' => $parent_id, 'type' => $type, 'fullWidth' => $section['fullWidth']);
        // Kortets ramme bruger sektionens layout og rendering.
        if (isset($section['cardDesign'])) {
            if ('basic' !== $section['cardDesign']) {
                return null;
            }
            $layout['cardDesign'] = 'basic';
        }
        foreach (array('backgroundColor', 'borderColor') as $key) {
            $value = $section[$key] ?? null;
            if (! is_string($value) || ! preg_match('/\A#[a-f0-9]{6}\z/i', $value)) {
                return null;
            }
            $layout[$key] = $value;
        }

        foreach (array('columns', 'gap', 'borderWidth', 'backgroundOpacity') as $key) {
            $value = $section[$key] ?? null;
            if (! is_int($value) || $value < ('columns' === $key ? 1 : 0)
                || $value > ('backgroundOpacity' === $key ? 100 : 9007199254740991)) {
                return null;
            }
            $layout[$key] = $value;
        }

        $sides = array('top', 'right', 'bottom', 'left');
        foreach (array('margin' => $sides, 'padding' => $sides, 'borderRadius' => array(
            'topLeft', 'topRight', 'bottomRight', 'bottomLeft',
        )) as $property => $keys) {
            if (! is_array($section[$property] ?? null)) {
                return null;
            }

            $layout[$property] = array();
            foreach ($keys as $key) {
                $value = $section[$property][$key] ?? null;
                if (null === $value && 'margin' === $property) {
                    continue;
                }
                if ((! is_int($value) && ! is_float($value)) || ! is_finite($value) || $value < 0
                    || $value > 9007199254740991) {
                    return null;
                }
                $layout[$property][$key] = $value;
            }
        }

        $seen_ids[$id] = $type;
        $sections[] = $layout;
    }

    return $sections;
}

function hexcode_validate_link_or_button($element)
{
    if (! is_string($element['text'] ?? null) || ! is_string($element['url'] ?? null)) {
        return null;
    }

    $url = trim($element['url']);
    if ('' !== $url) {
        $local = preg_match('~^(?:/(?!/)|#)~', $url);
        $external = preg_match('~^https?://~i', $url) && wp_parse_url($url, PHP_URL_HOST);
        if ((! $local && ! $external) || preg_match('/[\s\x00-\x1f\x7f]/u', $url) || false !== strpos($url, '\\')) {
            return null;
        }
    }
    $layout = array(
        'id' => $element['id'], 'parentId' => $element['parentId'], 'type' => $element['type'],
        'text' => $element['text'], 'url' => $url,
    );
    if ('link' === $element['type']) {
        return $layout;
    }
    foreach (array('backgroundColor', 'textColor', 'borderColor') as $key) {
        $color = $element[$key] ?? null;
        if (! is_string($color) || ! preg_match('/\A#[a-f0-9]{6}\z/i', $color)) {
            return null;
        }
        $layout[$key] = $color;
    }
    foreach (array('fontSize', 'paddingX', 'paddingY', 'radius', 'borderWidth') as $key) {
        $value = $element[$key] ?? null;
        if (! is_int($value) || $value < ('fontSize' === $key ? 1 : 0) || $value > 9007199254740991) {
            return null;
        }
        $layout[$key] = $value;
    }
    return $layout;
}

function hexcode_render_link_or_button($element)
{
    // Ufærdige links og knapper kan gemmes i editoren uden at blive vist på siden.
    $url = esc_url($element['url'], array('http', 'https'));
    if ('' === $url || '' === trim($element['text'])) {
        return '';
    }
    $style = 'overflow-wrap:anywhere;';
    if ('button' === $element['type']) {
        $style .= sprintf(
            'display:inline-block;box-sizing:border-box;max-width:100%%;text-align:center;text-decoration:none;'
            . 'background-color:%s;color:%s;border:%dpx solid %s;border-radius:%dpx;'
            . 'font-size:%dpx;line-height:1.4;padding:%dpx %dpx',
            $element['backgroundColor'], $element['textColor'], $element['borderWidth'], $element['borderColor'],
            $element['radius'], $element['fontSize'], $element['paddingY'], $element['paddingX']
        );
    } else {
        $style .= 'color:#1d4ed8;text-decoration:underline';
    }
    return '<div style="min-width:0"><a href="' . $url . '" style="' . esc_attr($style) . '">'
        . esc_html($element['text']) . '</a></div>';
}

function hexcode_render_saved_layout($sections)
{
    $by_parent = array();
    foreach ($sections as $section) {
        $by_parent[$section['parentId'] ?? ''][] = $section;
    }

    // Forældre og børn renderes som indhold. Editorens håndtag og dropområder indgår ikke.
    return '<div class="hexcode-layout" style="display:flex;flex-direction:column;min-width:0">'
        . hexcode_render_sections($by_parent, '') . '</div>';
}

function hexcode_render_sections($by_parent, $parent_id, $in_grid = false)
{
    $html = '';
    $siblings = $by_parent[$parent_id] ?? array();

    foreach ($siblings as $index => $section) {
        if (in_array($section['type'] ?? null, array('link', 'button'), true)) {
            $html .= hexcode_render_link_or_button($section);
            continue;
        }
        if ('image' === ($section['type'] ?? null)) {
            if ($section['attachmentId']) {
                $html .= hexcode_render_image($section);
            }
            continue;
        }

        if ('text' === ($section['type'] ?? null)) {
            $tag = $section['tag'];
            $html .= '<' . $tag . ' class="hexcode-text">'
                . esc_html($section['text']) . '</' . $tag . '>';
            continue;
        }

        $full_width = $section['fullWidth'];
        $root = '' === $parent_id;
        $margin = $section['margin'];
        $gutter = $full_width || ! $root ? '0px' : '1.5rem';
        $top = $in_grid || $full_width || ($siblings[$index - 1]['fullWidth'] ?? false)
            ? '0px'
            : ($index ? '0.75rem' : ($root ? '1.5rem' : '0px'));
        $left = isset($margin['left']) ? $margin['left'] . 'px' : $gutter;

        $style = 'box-sizing:border-box;min-width:0;max-width:none;'
            . sprintf('background-color:color-mix(in srgb,%s %s%%,transparent);', $section['backgroundColor'], $section['backgroundOpacity'])
            . 'border:' . $section['borderWidth'] . 'px solid ' . $section['borderColor'] . ';'
            . 'border-radius:' . implode('px ', $section['borderRadius']) . 'px;'
            . 'padding:' . implode('px ', $section['padding']) . 'px;'
            . 'margin-top:' . (isset($margin['top']) ? $margin['top'] . 'px' : $top) . ';'
            . 'margin-right:' . (isset($margin['right']) ? $margin['right'] . 'px' : $gutter) . ';'
            . 'margin-bottom:' . ($margin['bottom'] ?? 0) . 'px;';

        if ($root && $full_width) {
            $horizontal_margin = ($margin['left'] ?? 0) + ($margin['right'] ?? 0);
            $style .= 'width:max(0px,calc(var(--hexcode-layout-width,100%) - ' . $horizontal_margin . 'px));'
                . 'margin-left:calc(var(--hexcode-layout-left,0px) + ' . $left . ');';
        } else {
            $style .= 'margin-left:' . $left . ';';
        }

        // Tilføj en sektion med kolonner → brug div til at styre placeringen.
        // En række kolonner har ikke nødvendigvis sit eget emne eller sin egen overskrift.
        $html .= '<div class="hexcode-section"' . ($root && $full_width ? ' data-hexcode-full-width' : '')
            . ' style="' . esc_attr($style) . '"><div style="display:grid;min-height:4rem;grid-template-columns:repeat('
            . esc_attr($section['columns']) . ',minmax(0,1fr));gap:' . esc_attr($section['gap']) . 'px">'
            . hexcode_render_sections($by_parent, $section['id'], $section['columns'] > 1 || $section['gap'] > 0)
            . '</div></div>';
    }

    return $html;
}

function hexcode_render_image($image)
{
    $align = $image['align'] ?? 'left';
    $margin = 'center' === $align ? '0 auto' : ('right' === $align ? '0 0 0 auto' : '0 auto 0 0');
    $width = isset($image['width']) ? (int) $image['width'] . 'px' : 'auto';
    $height = isset($image['height']) ? (int) $image['height'] . 'px' : 'auto';
    $attributes = array(
        'style' => sprintf(
            'display:block;max-width:100%%;object-fit:cover;width:%s;height:%s;margin:%s;border-radius:%dpx',
            $width, $height, $margin, $image['radius'] ?? 0
        ),
    );
    if (isset($image['alt'])) {
        $attributes['alt'] = $image['alt'];
    }

    $img = wp_get_attachment_image($image['attachmentId'], 'large', false, $attributes);
    return $img ? '<div style="min-width:0">' . $img . '</div>' : '';
}
