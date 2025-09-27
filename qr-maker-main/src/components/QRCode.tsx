
import React, { useRef, useState, useEffect } from "react";
import QRCodeLib from "qrcode";
import * as htmlToImage from "html-to-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Download, Link } from "lucide-react";

type QRErrorCorrectionLevel = "L" | "M" | "Q" | "H";
type QROutputFormat = "png" | "jpeg" | "svg";

interface QRCodeOptions {
  text: string;
  foregroundColor: string;
  backgroundColor: string;
  errorCorrectionLevel: QRErrorCorrectionLevel;
  cornerRadius: number;
  logoImage: string | null;
}

const DEFAULT_QR_OPTIONS: QRCodeOptions = {
  text: "",
  foregroundColor: "#000000",
  backgroundColor: "#FFFFFF",
  errorCorrectionLevel: "M",
  cornerRadius: 0,
  logoImage: null,
};

const QRCode: React.FC = () => {
  const [options, setOptions] = useState<QRCodeOptions>(DEFAULT_QR_OPTIONS);
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>("");
  const [outputFormat, setOutputFormat] = useState<QROutputFormat>("png");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [embedCode, setEmbedCode] = useState<string>("");
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateQRCode = async () => {
    if (!options.text) {
      toast("Please enter a URL or text", {
        description: "The QR code needs content to be generated.",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const qrCodeOptions = {
        errorCorrectionLevel: options.errorCorrectionLevel,
        margin: 1,
        color: {
          dark: options.foregroundColor,
          light: options.backgroundColor,
        },
      };

      const dataUrl = await QRCodeLib.toDataURL(options.text, qrCodeOptions);
      setQrCodeDataURL(dataUrl);

      // Generate embed code
      const newEmbedCode = `<img src="${dataUrl}" alt="QR Code" width="200" height="200" />`;
      setEmbedCode(newEmbedCode);

      toast.success("QR code generated successfully!");
    } catch (error) {
      console.error("Error generating QR code:", error);
      toast.error("Failed to generate QR code", {
        description: "Please try again with different settings.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOptions({ ...options, text: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setOptions({
            ...options,
            logoImage: event.target.result as string,
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorChange = (
    type: "foregroundColor" | "backgroundColor",
    value: string
  ) => {
    setOptions({ ...options, [type]: value });
  };

  const handleErrorCorrectionChange = (value: QRErrorCorrectionLevel) => {
    setOptions({ ...options, errorCorrectionLevel: value });
  };

  const handleCornerRadiusChange = (value: number[]) => {
    setOptions({ ...options, cornerRadius: value[0] });
  };

  const handleRemoveLogo = () => {
    setOptions({ ...options, logoImage: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const downloadQRCode = async () => {
    if (!qrCodeRef.current) return;

    let dataUrl: string;
    try {
      switch (outputFormat) {
        case "jpeg":
          dataUrl = await htmlToImage.toJpeg(qrCodeRef.current, {
            quality: 0.95,
            backgroundColor: options.backgroundColor,
          });
          break;
        case "svg":
          dataUrl = await htmlToImage.toSvg(qrCodeRef.current, {
            backgroundColor: options.backgroundColor,
          });
          break;
        case "png":
        default:
          dataUrl = await htmlToImage.toPng(qrCodeRef.current, {
            backgroundColor: options.backgroundColor,
          });
          break;
      }

      // Create a temporary link to download the image
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `qrcode.${outputFormat}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("QR code downloaded successfully!");
    } catch (error) {
      console.error("Error downloading QR code:", error);
      toast.error("Failed to download QR code");
    }
  };

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(embedCode);
    toast.success("Embed code copied to clipboard!");
  };

  useEffect(() => {
    // Generate a dummy QR code initially
    setQrCodeDataURL("");
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <div className="grid gap-8 md:grid-cols-2">
        {/* QR Code Preview Section */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              "bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm transform transition-all duration-300",
              qrCodeDataURL ? "animate-scale-up" : ""
            )}
          >
            <div
              ref={qrCodeRef}
              className="relative aspect-square max-w-[250px] mx-auto flex items-center justify-center bg-white rounded-lg overflow-hidden"
              style={{ backgroundColor: options.backgroundColor }}
            >
              {qrCodeDataURL ? (
                <>
                  <img
                    src={qrCodeDataURL}
                    alt="QR Code"
                    className={cn(
                      "w-full h-full object-contain animate-fade-in",
                      options.cornerRadius > 0 && "rounded-lg"
                    )}
                    style={{
                      borderRadius: `${options.cornerRadius * 0.25}rem`,
                    }}
                  />
                  {options.logoImage && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <img
                        src={options.logoImage}
                        alt="Logo"
                        className="w-1/4 h-1/4 object-contain"
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center animate-pulse-blue">
                  <svg
                    className="w-24 h-24 text-primary/30"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M1 1h6v6H1V1zm1 1v4h4V2H2zm7-1h6v6H9V1zm1 1v4h4V2h-4zM1 9h6v6H1V9zm1 1v4h4v-4H2zm7-1h6v6H9V9zm1 1v4h4v-4h-4z" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 w-full max-w-sm space-y-4">
            <div className="flex gap-2">
              <Select
                value={outputFormat}
                onValueChange={(value) => setOutputFormat(value as QROutputFormat)}
              >
                <SelectTrigger className="w-1/3">
                  <SelectValue placeholder="Format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="png">PNG</SelectItem>
                  <SelectItem value="jpeg">JPEG</SelectItem>
                  <SelectItem value="svg">SVG</SelectItem>
                </SelectContent>
              </Select>
              <Button
                className="w-2/3 flex gap-2"
                onClick={downloadQRCode}
                disabled={!qrCodeDataURL}
              >
                <Download className="h-4 w-4" /> Download
              </Button>
            </div>
            <div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full"
                    disabled={!qrCodeDataURL}
                  >
                    <Link className="h-4 w-4 mr-2" /> Get Embed Code
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-4">
                    <h4 className="font-medium">Embed this QR Code</h4>
                    <div className="rounded bg-muted p-3 text-xs overflow-auto max-h-40">
                      {embedCode}
                    </div>
                    <Button className="w-full" onClick={copyEmbedCode}>
                      Copy Code
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* QR Code Configuration */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="url">Enter URL or Text</Label>
            <div className="flex gap-2">
              <Input
                id="url"
                placeholder="https://example.com"
                value={options.text}
                onChange={handleTextChange}
                className="flex-1"
              />
              <Button
                onClick={generateQRCode}
                disabled={isGenerating || !options.text}
                className={cn(
                  isGenerating && "opacity-70",
                )}
              >
                {isGenerating ? "Generating..." : "Generate"}
              </Button>
            </div>
          </div>

          <Tabs defaultValue="colors">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="colors">Colors</TabsTrigger>
              <TabsTrigger value="style">Style</TabsTrigger>
              <TabsTrigger value="logo">Logo</TabsTrigger>
            </TabsList>
            <TabsContent value="colors" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="foreground">Foreground Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="foreground"
                    type="color"
                    value={options.foregroundColor}
                    onChange={(e) =>
                      handleColorChange("foregroundColor", e.target.value)
                    }
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={options.foregroundColor}
                    onChange={(e) =>
                      handleColorChange("foregroundColor", e.target.value)
                    }
                    className="flex-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="background">Background Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="background"
                    type="color"
                    value={options.backgroundColor}
                    onChange={(e) =>
                      handleColorChange("backgroundColor", e.target.value)
                    }
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={options.backgroundColor}
                    onChange={(e) =>
                      handleColorChange("backgroundColor", e.target.value)
                    }
                    className="flex-1"
                  />
                </div>
              </div>
            </TabsContent>
            <TabsContent value="style" className="space-y-4">
              <div className="space-y-2">
                <Label>Error Correction Level</Label>
                <Select
                  value={options.errorCorrectionLevel}
                  onValueChange={(value) =>
                    handleErrorCorrectionChange(value as QRErrorCorrectionLevel)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">Low (7%)</SelectItem>
                    <SelectItem value="M">Medium (15%)</SelectItem>
                    <SelectItem value="Q">Quartile (25%)</SelectItem>
                    <SelectItem value="H">High (30%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label>Corner Radius</Label>
                  <span className="text-sm text-muted-foreground">
                    {options.cornerRadius}px
                  </span>
                </div>
                <Slider
                  value={[options.cornerRadius]}
                  min={0}
                  max={20}
                  step={1}
                  onValueChange={handleCornerRadiusChange}
                />
              </div>
            </TabsContent>
            <TabsContent value="logo" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="logo">Upload Logo (Optional)</Label>
                <Input
                  id="logo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="cursor-pointer"
                />
                {options.logoImage && (
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded bg-white p-1">
                        <img
                          src={options.logoImage}
                          alt="Uploaded logo"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-sm">Logo uploaded</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleRemoveLogo}>
                      Remove
                    </Button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  For best results, use error correction level "H" when adding a logo
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="text-sm text-muted-foreground mt-8">
            <p>
              Higher error correction levels (H) allow for better scanning even if parts
              of the QR code are damaged or obscured, but result in denser patterns.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCode;
