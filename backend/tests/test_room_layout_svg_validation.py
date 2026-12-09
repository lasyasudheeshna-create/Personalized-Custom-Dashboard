import unittest

from app.routes.building import _is_safe_generated_svg


VALID_SVG = (
    b'<svg viewBox="0 0 20 20" version="1.1" '
    b'xmlns="http://www.w3.org/2000/svg" '
    b'desc="Created with imagetracer.js version 1.2.6">'
    b'<path fill="rgb(56,189,248)" stroke="rgb(56,189,248)" '
    b'stroke-width="0" opacity="1" d="M0 0L20 20Z"/></svg>'
)


class RoomLayoutSvgValidationTests(unittest.TestCase):
    def test_accepts_generated_svg_paths(self):
        self.assertTrue(_is_safe_generated_svg(VALID_SVG))

    def test_rejects_scripts_and_external_references(self):
        script_svg = VALID_SVG.replace(b"</svg>", b"<script>alert(1)</script></svg>")
        external_reference_svg = VALID_SVG.replace(
            b'<path ', b'<path href="https://example.test/x" '
        )

        self.assertFalse(_is_safe_generated_svg(script_svg))
        self.assertFalse(_is_safe_generated_svg(external_reference_svg))


if __name__ == "__main__":
    unittest.main()
